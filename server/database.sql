-- =============================================================================
-- Urban Sentinel — Schema MySQL de référence
-- =============================================================================
-- Ce fichier est généré pour documentation. La création réelle des tables
-- est gérée par Prisma Migrate :
--     cd server
--     npx prisma migrate dev --name init
--     npm run seed
--
-- Utilisez ce script uniquement si vous voulez initialiser la base à la main.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `urban_sentinel`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `urban_sentinel`;

-- ---------------------------------------------------------------------------
-- USERS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `User` (
  `id`        VARCHAR(191) NOT NULL,
  `email`     VARCHAR(255) NOT NULL UNIQUE,
  `password`  VARCHAR(255) NOT NULL,
  `fullName`  VARCHAR(191) NOT NULL,
  `role`      ENUM('SUPER_ADMIN','ADMIN','AUTORITE','CITIZEN') NOT NULL DEFAULT 'CITIZEN',
  `isActive`  TINYINT(1)   NOT NULL DEFAULT 1,
  `createdAt` DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3)  NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `User_email_idx` (`email`)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- CATEGORIES
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Category` (
  `id`        VARCHAR(191) NOT NULL,
  `name`      VARCHAR(100) NOT NULL UNIQUE,
  `slug`      VARCHAR(100) NOT NULL UNIQUE,
  `color`     VARCHAR(20)  NULL,
  `createdAt` DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- INCIDENTS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Incident` (
  `id`           VARCHAR(191) NOT NULL,
  `title`        VARCHAR(140) NOT NULL,
  `description`  TEXT NOT NULL,
  `type`         ENUM('ACCIDENT','INONDATION','INCENDIE','MANIFESTATION',
                      'PANNE_ELECTRIQUE','EMBOUTEILLAGE','EFFONDREMENT','AUTRE') NOT NULL,
  `severity`     ENUM('FAIBLE','MOYENNE','ELEVEE','CRITIQUE') NOT NULL,
  `status`       ENUM('SIGNALE','EN_COURS','RESOLU','REJETE') NOT NULL DEFAULT 'SIGNALE',
  `lat`          DOUBLE NOT NULL,
  `lng`          DOUBLE NOT NULL,
  `address`      VARCHAR(255) NULL,
  `imageUrl`     VARCHAR(500) NULL,
  `reportedById` VARCHAR(191) NOT NULL,
  `categoryId`   VARCHAR(191) NULL,
  `createdAt`    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt`    DATETIME(3)  NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `Incident_status_idx` (`status`),
  INDEX `Incident_type_idx` (`type`),
  INDEX `Incident_reportedById_idx` (`reportedById`),
  INDEX `Incident_categoryId_idx` (`categoryId`),
  CONSTRAINT `Incident_reportedById_fk`
    FOREIGN KEY (`reportedById`) REFERENCES `User`(`id`) ON DELETE CASCADE,
  CONSTRAINT `Incident_categoryId_fk`
    FOREIGN KEY (`categoryId`) REFERENCES `Category`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- COMMENTS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Comment` (
  `id`         VARCHAR(191) NOT NULL,
  `content`    TEXT NOT NULL,
  `incidentId` VARCHAR(191) NOT NULL,
  `authorId`   VARCHAR(191) NOT NULL,
  `createdAt`  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `Comment_incidentId_idx` (`incidentId`),
  INDEX `Comment_authorId_idx` (`authorId`),
  CONSTRAINT `Comment_incidentId_fk`
    FOREIGN KEY (`incidentId`) REFERENCES `Incident`(`id`) ON DELETE CASCADE,
  CONSTRAINT `Comment_authorId_fk`
    FOREIGN KEY (`authorId`) REFERENCES `User`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------------
-- NOTIFICATIONS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Notification` (
  `id`         VARCHAR(191) NOT NULL,
  `userId`     VARCHAR(191) NOT NULL,
  `type`       ENUM('INCIDENT_CREATED','INCIDENT_STATUS_CHANGED',
                    'INCIDENT_RESOLVED','COMMENT_ADDED','SYSTEM') NOT NULL,
  `title`      VARCHAR(191) NOT NULL,
  `message`    TEXT NOT NULL,
  `isRead`     TINYINT(1) NOT NULL DEFAULT 0,
  `incidentId` VARCHAR(191) NULL,
  `createdAt`  DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `Notification_userId_isRead_idx` (`userId`,`isRead`),
  INDEX `Notification_createdAt_idx` (`createdAt`),
  CONSTRAINT `Notification_userId_fk`
    FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE,
  CONSTRAINT `Notification_incidentId_fk`
    FOREIGN KEY (`incidentId`) REFERENCES `Incident`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB; 
