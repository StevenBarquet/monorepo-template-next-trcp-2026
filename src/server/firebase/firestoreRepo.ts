import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  type DocumentData,
  type DocumentReference,
  type DocumentSnapshot,
  getDoc,
  getDocs,
  type Query,
  query,
  type QuerySnapshot,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  type WhereFilterOp,
  type Transaction,
  writeBatch
} from 'firebase/firestore';
import { type ITableName } from './dbConstants';
import { db } from './firestoreConfig';
import { type ArrayOfObjKeys } from 'src/shared/types/utils';
import createDebug from 'debug';

const debug = createDebug('app:dev');

/** Devuelve una copia del objeto sin las claves indicadas (reemplazo nativo de omit) */
function omit<T extends Record<string, any>>(obj: T, keys: string[]): T {
  const result = { ...obj };
  for (const key of keys) delete result[key];
  return result;
}

export interface FirestoreRepoConfig<T> {
  collectionName: ITableName;
  /** Objeto para inicializar valores en el esquema  */
  defaults?: Partial<T>;
  /** Arreglo de los nombres de las props en tu esquema que son valores únicos en la colección */
  unique?: ArrayOfObjKeys<T>;
}

/**
 * La función createFirestoreRepo genera un repositorio de Firestore personalizado y fácil de usar para una colección específica en su base de datos. Solo necesita proporcionar una configuración que incluya el nombre de la colección, los valores predeterminados y los campos únicos para crear un conjunto de funciones CRUD sólidas y seguras.
 *
 * @param config - Un objeto de configuración con las siguientes propiedades:
 *   - collectionName: Nombre de la colección en Firestore.
 *   - defaults: Objeto que contiene valores predeterminados para campos específicos en el documento.
 *   - unique: Arrasy de campos únicos que deben ser verificados antes de las operaciones de creación y actualización.
 * @returns Un objeto con funciones CRUD personalizadas para la colección especificada.
 */
export function createFirestoreRepo<T extends Record<string, any>>(
  config: FirestoreRepoConfig<T>
) {
  const { collectionName, defaults, unique } = config;
  const withUnique = unique?.length;
  type ModelWithID = T & { id: string };
  type PartialModelWithID = Partial<T> & { id: string };

  return {
    safeCreate: withUnique
      ? async (input: T) => {
          let docOperation = undefined;
          await runTransaction(db, async (transaction) => {
            const fullData = { ...defaults, ...omit(input, ['id']) } as T;
            await checkUniqueFields(
              transaction,
              collectionName,
              unique,
              fullData
            );

            const dbRef = collection(db, collectionName);
            const docRef = await addDoc(dbRef, fullData);
            docOperation = docRef;
            debug(
              `nuevo registro para "${collectionName}" creado con id: ${docRef.id}`
            );
          });
          return docOperation as unknown as
            | undefined
            | DocumentReference<DocumentData>;
        }
      : undefined,
    create: async (input: T) => {
      const fullData = { ...defaults, ...omit(input, ['id']) } as T;

      const dbRef = collection(db, collectionName);
      const docRef = await addDoc(dbRef, fullData);

      debug(
        `nuevo registro para "${collectionName}" creado con id: ${docRef.id}`
      );
      return docRef as DocumentReference<DocumentData> | undefined;
    },
    delete: async (docId: string) => {
      const docRef = doc(db, collectionName, docId);
      await deleteDoc(docRef);
      debug(`registro eliminado en "${collectionName}" con id: ${docId}`);
    },
    deleteBatch: async (docIds: string[]) => {
      const batch = writeBatch(db);

      docIds.forEach((docId) => {
        const docRef = doc(db, collectionName, docId);
        batch.delete(docRef);
      });

      await batch.commit();

      debug(
        `Registros eliminados en "${collectionName}" con ids: ${docIds.join(
          ', '
        )}`
      );
    },
    updateBatch: async (models: Array<PartialModelWithID>) => {
      const batch = writeBatch(db);

      models.forEach((model) => {
        const { id, ...data } = model;
        const docRef = doc(db, collectionName, id);
        batch.update(docRef, data);
      });

      await batch.commit();

      debug(
        `Registros actualizados en "${collectionName}"`
      );
    },
    safeUpdate: withUnique
      ? async (docId: string, updatedData: Partial<T>) => {
          // Valida la unicidad de los campos antes de actualizar.
          await runTransaction(db, async (transaction) => {
            await checkUniqueFields(
              transaction,
              collectionName,
              unique,
              updatedData
            );
          });

          const docRef = doc(db, collectionName, docId);
          await updateDoc(docRef, omit(updatedData, ['id']) as T);
          debug(`registro actualizado en "${collectionName}" con id: ${docId}`);
        }
      : undefined,
    update: async (updatedData: PartialModelWithID) => {
      const docRef = doc(db, collectionName, updatedData.id);
      await updateDoc(docRef, omit(updatedData, ['id']));
      debug(`registro actualizado en "${collectionName}" con id: ${updatedData.id}`);
    },
    safeUpsert: withUnique
      ? async (data: Partial<T> & { id: string }) => {
          // Valida la unicidad de los campos antes del upsert.
          await runTransaction(db, async (transaction) => {
            await checkUniqueFields(transaction, collectionName, unique, data);
          });

          const docRef = doc(db, collectionName, data.id);
          await setDoc(
            docRef,
            { ...defaults, ...omit(data, ['id']) },
            { merge: true }
          );
          debug(
            `registro actualizado/agregado en "${collectionName}" con id: ${data.id}`
          );
        }
      : undefined,
    upsert: async (data: Partial<T> & { id: string }) => {
      const docRef = doc(db, collectionName, data.id);
      await setDoc(
        docRef,
        { ...defaults, ...omit(data, ['id']) },
        { merge: true }
      );
      debug(
        `registro actualizado/agregado en "${collectionName}" con id: ${data.id}`
      );
    },
    findById: async (docId: string) => {
       try {
    debug(`Buscando documento en colección: ${collectionName} con ID: ${docId}`);
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = { id: docSnap.id, ...docSnap.data() } as unknown as ModelWithID;
      const fullInfo: Omit<
        DocumentSnapshot<DocumentData>,
        'data' | 'exists'
      > & {
        data: T;
        exists: boolean;
      } = {
        exists: docSnap.exists(),
        get: docSnap.get.bind(docSnap),
        id: docSnap.id,
        metadata: docSnap.metadata,
        ref: docSnap.ref,
        toJSON: docSnap.toJSON.bind(docSnap),
        data,
      };
      debug(`Búsqueda exitosa en "${collectionName}" con id: ${fullInfo.id}`);
      return fullInfo;
    } else {
      debug(`Documento con ID: ${docId} no encontrado en la colección: ${collectionName}`);
      return null;
    }
  } catch (error) {
    debug(`Error al buscar documento con ID: ${docId} en la colección: ${collectionName} %O`, error);
    return null;
  }
    },
    find: async (options?: {
      field?: keyof T;
      value?: unknown;
      whereOp?: WhereFilterOp;
    }) => {
      const usersRef = collection(db, collectionName);
      let q: Query;

      const field = options?.field;
      const value = options?.value;
      const whereOp = options?.whereOp;
      if (field && value) {
        q = query(usersRef, where(field as string, whereOp || '==', value));
      } else {
        q = query(usersRef);
      }

      const querySnapshot = await getDocs(q);

      const results: ModelWithID[] = [];
      querySnapshot.forEach((doc) => {
        results.push({ id: doc.id, ...doc.data() } as unknown as ModelWithID);
      });

      // Invierte el orden de los resultados
      results.reverse();

      const fullInfo: Omit<QuerySnapshot<DocumentData>, 'forEach'> & {
        results: ModelWithID[];
      } = {
        docs: querySnapshot.docs,
        empty: querySnapshot.empty,
        metadata: querySnapshot.metadata,
        docChanges: querySnapshot.docChanges.bind(querySnapshot),
        query: querySnapshot.query,
        size: querySnapshot.size,
        toJSON: querySnapshot.toJSON.bind(querySnapshot),
        results,
      };
      debug(
        `búsqueda exitosa en "${collectionName}" con un total de: ${fullInfo.size} items`
      );
      return fullInfo;
    },
  };
}

/** Operación transaccionada que valida que solo se inserten valores únicos dado un arreglo específico "uniqueFields" */
async function checkUniqueFields<T extends Record<string, any>>(
  transaction: Transaction,
  collectionName: ITableName,
  uniqueFields: ArrayOfObjKeys<T>,
  toInsert: Partial<T>
) {
  for (const fieldName of uniqueFields) {
    const fieldValue = toInsert[fieldName];

    if (fieldValue) {
      const fieldRef = doc(db, String(collectionName), fieldValue as string);
      const fieldSnap = await transaction.get(fieldRef);

      if (fieldSnap.exists()) {
        throw new Error(`${String(fieldName)} ya existe, error de clave duplicada`);
      }

      // Si el valor no existe aún, lo registra en la colección de únicos.
      transaction.set(fieldRef, { [fieldName]: fieldValue });
    }
  }
}
