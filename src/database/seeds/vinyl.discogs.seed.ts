import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import axios from 'axios';
import { VinylEntity } from '../../vinyl/model/vinyl.entity';
import { DiscogsSearchResponse } from '../../discogs/types/discogs.types';

export async function seedVinylsFromDiscogs(
    dataSource: DataSource,
    token: string
): Promise<void> {
    const vinylRepo = dataSource.getRepository(VinylEntity);
    console.log('Fetching vinyls from Discogs API...');

    const { data } = await axios.get<DiscogsSearchResponse>(
        'https://api.discogs.com/database/search',
        { params: { q: 'rock', type: 'release', per_page: 50, token } }
    );

    console.log(`📦 Retrieved ${data.results.length} records from Discogs`);

    if (!data.results.length) {
        console.warn('No results — check your Discogs token.');
        return;
    }

    const vinyls = data.results.map((record) => {
        const [artistName, title] = record.title.split(' - ', 2);
        return {
            title: title?.trim() || record.title,
            authorName: record.artist || artistName?.trim() || 'Unknown Artist',
            description:
                record.genre && record.genre.length > 0
                    ? `Genre: ${record.genre.join(', ')}`
                    : 'Imported from Discogs',
            price: Number((Math.random() * 50 + 10).toFixed(2)),
            image: record.cover_image,
        };
    });

    await vinylRepo.insert(vinyls);
    console.log(`Inserted ${vinyls.length} vinyls into the database`);
}
