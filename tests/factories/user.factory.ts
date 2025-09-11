import { faker } from '@faker-js/faker';
import { Factory } from 'factory.ts';
import type { User } from '@/lib/stores/auth-store';

export const UserFactory = Factory.define<User>(({ sequence }) => ({
  id: faker.string.uuid(),
  email: faker.internet.email(),
  firstName: faker.person.firstName(),
  lastName: faker.person.lastName(),
  role: faker.helpers.arrayElement(['admin', 'user', 'moderator']),
  isActive: faker.datatype.boolean(),
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
  tenantId: faker.string.uuid(),
  profileImage: faker.image.avatar(),
  preferences: {
    theme: faker.helpers.arrayElement(['light', 'dark']),
    notifications: faker.datatype.boolean(),
    language: faker.helpers.arrayElement(['en', 'es', 'fr']),
  },
}));

export const CreateUserDtoFactory = Factory.define(() => ({
  email: faker.internet.email(),
  firstName: faker.person.firstName(),
  lastName: faker.person.lastName(),
  role: faker.helpers.arrayElement(['user', 'moderator']),
  password: faker.internet.password({ length: 12 }),
}));

// Pre-built users for testing
export const TestUsers = {
  admin: UserFactory.build({ 
    role: 'admin', 
    email: 'admin@test.com',
    firstName: 'Admin',
    lastName: 'User',
    isActive: true 
  }),
  
  regularUser: UserFactory.build({ 
    role: 'user',
    email: 'user@test.com',
    firstName: 'Regular',
    lastName: 'User',
    isActive: true 
  }),
  
  inactiveUser: UserFactory.build({ 
    role: 'user',
    email: 'inactive@test.com',
    firstName: 'Inactive',
    lastName: 'User',
    isActive: false 
  }),
};