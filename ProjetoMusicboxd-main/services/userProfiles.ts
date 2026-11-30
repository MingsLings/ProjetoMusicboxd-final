import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { UserProfile } from '../types';
import { db } from './firebase';

const profilesCollection = collection(db, 'userProfiles');

export function salvarPerfilPublico(userId: string, displayName: string) {
  return setDoc(doc(profilesCollection, userId), { displayName: displayName.trim() });
}

export function observarPerfis(
  onChange: (profiles: UserProfile[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(profilesCollection, (snapshot) => {
    const profiles = snapshot.docs
      .map((item) => ({
        id: item.id,
        displayName: typeof item.data().displayName === 'string' ? item.data().displayName.trim() : '',
      }))
      .filter((profile) => profile.displayName)
      .sort((a, b) => a.displayName.localeCompare(b.displayName, 'pt-BR'));
    onChange(profiles);
  }, onError);
}
