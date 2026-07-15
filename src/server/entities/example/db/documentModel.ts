import { createFirestoreRepo } from "src/server/firebase/firestoreRepo";
import { type ModelExample } from "src/server/entities/example/exampleTypes";

export const exampleRepo = createFirestoreRepo<ModelExample>({
  collectionName: 'example',
});
