export default {
    schema: './schema.prisma',
    migrations: './migrations',
    datasource: {
        url: process.env.DATABASE_URL!,
    },
};
