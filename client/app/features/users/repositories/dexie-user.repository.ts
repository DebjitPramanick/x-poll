// import { db } from '@/database';
// import type { User, UserLogIn, UserSignUp } from '../types';
// import type { UserRepository } from './user.repository';
// import { CURRENT_USER_STORAGE_KEY } from '../constants';
// import { getNowISO } from '@/lib/date';
// import { getAvatarUrl } from '@/lib/generic';

// export class DexieUserRepository implements UserRepository {
//   async logIn(user: UserLogIn): Promise<User> {
//     const { name, email } = user;
//     const loggedInUser = await db.users
//       .where('[name+email]')
//       .equals([name, email])
//       .first();

//     if (!loggedInUser) {
//       throw new Error('The user could not be found.', {
//         cause: 'NOT_FOUND',
//       });
//     }

//     localStorage.setItem(CURRENT_USER_STORAGE_KEY, loggedInUser.id);

//     return loggedInUser;
//   }

//   async signUp(user: UserSignUp): Promise<User> {
//     const { name, email } = user;

//     const existingUser = await db.users
//       .where('[name+email]')
//       .equals([name, email])
//       .first();

//     if (existingUser) {
//       throw new Error('The user already exists.');
//     }

//     const nowISO = getNowISO();

//     const newUser: User = {
//       ...user,
//       id: crypto.randomUUID(),
//       avatarUrl: getAvatarUrl(user.email),
//       createdAt: nowISO,
//       updatedAt: nowISO,
//     };

//     await db.users.add(newUser);

//     localStorage.setItem(CURRENT_USER_STORAGE_KEY, newUser.id);

//     return newUser;
//   }

//   async getCurrentUser(): Promise<User | null> {
//     const currentUserId = localStorage.getItem(CURRENT_USER_STORAGE_KEY) || '';
//     if (!currentUserId) {
//       throw new Error('User is not logged in.');
//     }
//     const currentUser = await db.users
//       .where('id')
//       .equals(currentUserId)
//       .first();

//     return currentUser || null;
//   }

//   async logOut(): Promise<void> {
//     const currentUser = await this.getCurrentUser();
//     if (!currentUser) {
//       throw new Error('The user could not be found.');
//     }
//     localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
//   }

//   async getById(userId: string): Promise<User | null> {
//     const existingUser = await db.users.get(userId);
//     if (!existingUser) {
//       throw new Error('The user could not be found.');
//     }
//     return existingUser;
//   }
// }
