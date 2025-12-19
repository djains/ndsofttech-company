import auth from '@react-native-firebase/auth';

export default auth;

export const createUserWithEmailAndPassword = async (
  authInstance: any,
  email: string,
  password: string
) => {
  return await authInstance().createUserWithEmailAndPassword(email, password);
};

export const signInWithEmailAndPassword = async (
  authInstance: any,
  email: string,
  password: string
) => {
  return await authInstance().signInWithEmailAndPassword(email, password);
};