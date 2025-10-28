import { DataSource, Repository } from 'typeorm';
import { VinylEntity } from '../model/vinyl.entity';
import { InjectDataSource } from '@nestjs/typeorm';

export class VinylRepository extends Repository<VinylEntity> {
    constructor(@InjectDataSource() private readonly dataSource: DataSource) {
        super(VinylEntity, dataSource.createEntityManager());
    }

    async findAllWithFirstReview() {
        const query = `
          SELECT 
            v.id,
            v.title,
            v."authorName" AS "authorName",
            v.description,
            v.price,
            v.image,
            v."averageScore" AS "averageScore",
            COALESCE(AVG(r.score), 0) AS "avgReviewScore",
            (
              SELECT r2.comment
              FROM reviews r2
              WHERE r2."vinylId" = v.id
              ORDER BY r2."createdAt" ASC
              LIMIT 1
            ) AS "firstReviewComment",
            (
              SELECT CONCAT(u."firstName", ' ', u."lastName")
              FROM reviews r3
              JOIN users u ON u.id = r3."userId"
              WHERE r3."vinylId" = v.id
              ORDER BY r3."createdAt" ASC
              LIMIT 1
            ) AS "firstReviewUser"
          FROM vinyls v
          LEFT JOIN reviews r ON r."vinylId" = v.id
          WHERE v."isSold" = false 
          GROUP BY v.id
          ORDER BY v.title ASC;
        `;
        return this.dataSource.query(query);
    }
}
