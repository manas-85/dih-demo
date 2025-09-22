import { faker } from '@faker-js/faker';
import { Factory } from 'factory.ts';
import type { User } from '@/lib/stores/auth-store';

export const UserFactory = Factory.define<User>(({ sequence }) => ({
  id: faker.string.uuid(),
  email: faker.internet.email(),
  name: faker.person.fullName(),
  firstName: faker.person.firstName(),
  lastName: faker.person.lastName(),
  role: faker.helpers.arrayElement(['admin', 'user', 'moderator']),
  tenantId: faker.string.uuid(),
  tenantName: faker.company.name(),
  isActive: faker.datatype.boolean(),
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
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
    name: 'Admin User',
    firstName: 'Admin',
    lastName: 'User',
    tenantName: 'Test Tenant',
    isActive: true,
  }),

  regularUser: UserFactory.build({
    role: 'user',
    email: 'user@test.com',
    name: 'Regular User',
    firstName: 'Regular',
    lastName: 'User',
    tenantName: 'Test Tenant',
    isActive: true,
  }),

  inactiveUser: UserFactory.build({
    role: 'user',
    email: 'inactive@test.com',
    name: 'Inactive User',
    firstName: 'Inactive',
    lastName: 'User',
    tenantName: 'Test Tenant',
    isActive: false,
  }),
};
