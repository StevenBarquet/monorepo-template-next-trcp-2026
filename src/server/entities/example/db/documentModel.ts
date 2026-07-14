import { createFirestoreRepo } from "src/server/firebase/firestoreRepo";
import { type ModelExample } from "../exampleTypes";

export const exampleRepo = createFirestoreRepo<ModelExample>({
  collectionName: 'example',
});
