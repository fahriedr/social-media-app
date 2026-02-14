import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger';

const prisma = new PrismaClient({
    log: ['query', 'error', 'warn'],
});

export const connectDatabase = async () => {
    try {
        await prisma.$connect();
        logger.info('Database connected successfully');
    } catch (error) {
        logger.error('Database connection failed', error);
        process.exit(1);
    }
};

export const disconnectDatabase = async () => {
    await prisma.$disconnect();
};

export default prisma;