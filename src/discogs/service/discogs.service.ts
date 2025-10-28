import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';
import type { AxiosResponse } from 'axios/index';
import { ConfigurationService } from '../../config/service/config.service';
import { IDiscogsService } from './interface/discogs.interface';
import {
    DiscogsDetailsResponse,
    DiscogsSearchResponse,
} from '../types/discogs.types';
import { DiscogsSearchResultDto } from '../../vinyl/model/dto/discogs/searchResult.dto';
import { DiscogsVinylDetailsDto } from '../../vinyl/model/dto/discogs/vinylDetails.dto';

@Injectable()
export class DiscogsService extends IDiscogsService {
    private readonly baseUrl = 'https://api.discogs.com';

    constructor(private readonly config: ConfigurationService) {
        super();
    }

    async searchVinyls(query: string): Promise<DiscogsSearchResultDto[]> {
        const token = this.config.getDiscogsToken();

        try {
            const response: AxiosResponse<DiscogsSearchResponse> =
                await axios.get(`${this.baseUrl}/database/search`, {
                    params: {
                        q: query,
                        type: 'release',
                        per_page: 10,
                        token,
                    },
                });

            return response.data.results.map((r) => ({
                id: r.id,
                title: r.title,
                coverImage: r.cover_image,
                year: r.year,
                genre: r.genre,
            }));
        } catch (error) {
            throw new HttpException(
                'Failed to fetch Discogs data',
                HttpStatus.BAD_REQUEST
            );
        }
    }

    async getVinylDetails(id: number): Promise<DiscogsVinylDetailsDto> {
        const token = this.config.getDiscogsToken();

        try {
            const response: AxiosResponse<DiscogsDetailsResponse> =
                await axios.get(`${this.baseUrl}/releases/${id}`, {
                    params: { token },
                });

            const data = response.data;

            return {
                title: data.title,
                authorName: data.artists?.[0]?.name || 'Unknown Artist',
                description: data.notes || 'Imported from Discogs',
                price: Number((Math.random() * 50 + 10).toFixed(2)),
                image: data.images?.[0]?.uri,
            };
        } catch (error) {
            throw new HttpException(
                'Failed to fetch Discogs record details',
                HttpStatus.BAD_REQUEST
            );
        }
    }
}
