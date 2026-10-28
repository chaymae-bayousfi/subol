// model Role {
//   id          String   @id @default(uuid()) @db.Uuid
//   name        String   @unique
//   description String?
//   createdAt   DateTime @default(now())
//   updatedAt   DateTime @updatedAt

//   users       User[]
// }

// model User {
//   id           String    @id @default(uuid()) @db.Uuid
//   email        String    @unique
//   passwordHash String
//   roleId       String    @db.Uuid
//   isActive     Boolean   @default(true)
//   lastLoginAt  DateTime?
//   createdAt    DateTime  @default(now())
//   updatedAt    DateTime  @updatedAt

//   role         Role      @relation(fields: [roleId], references: [id])
//   profile      Profile?
// }

// model Profile {
//   id        String   @id @default(uuid()) @db.Uuid
//   userId    String   @unique @db.Uuid
//   firstName String
//   lastName  String
//   username  String   @unique
//   bio       String?
//   avatarUrl String?
//   location  String?
//   createdAt DateTime @default(now())
//   updatedAt DateTime @updatedAt

//   user      User     @relation(fields: [userId], references: [id])
// }