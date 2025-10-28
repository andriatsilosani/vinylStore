import { Test, TestingModule } from '@nestjs/testing';
import { DiscogsService } from '../discogs.service';
import { ConfigurationService } from '../../../config/service/config.service';
import axios from 'axios';
import { HttpException, HttpStatus } from '@nestjs/common';
import {
    DiscogsSearchResponse,
    DiscogsDetailsResponse,
} from '../../types/discogs.types';

// Mock axios globally
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('DiscogsService', () => {
    let service: DiscogsService;
    let configService: jest.Mocked<ConfigurationService>;

    beforeEach(async () => {
        configService = {
            getDiscogsToken: jest.fn().mockReturnValue('mock_discogs_token'),
        } as any;

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                DiscogsService,
                { provide: ConfigurationService, useValue: configService },
            ],
        }).compile();

        service = module.get<DiscogsService>(DiscogsService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('searchVinyls', () => {
        it('should return a list of vinyls mapped to DTO format', async () => {
            const mockApiResponse: DiscogsSearchResponse = {
                pagination: {
                    items: 2,
                    page: 1,
                    pages: 1,
                    per_page: 2,
                    urls: {},
                },
                results: [
                    {
                        id: 123,
                        title: 'Abbey Road',
                        cover_image: 'https://image.com/abbey.jpg',
                        year: 1969,
                        genre: ['Rock'],
                    },
                    {
                        id: 456,
                        title: 'The Wall',
                        cover_image: 'https://image.com/wall.jpg',
                        year: 1979,
                        genre: ['Progressive Rock'],
                    },
                ],
            };

            mockedAxios.get.mockResolvedValueOnce({ data: mockApiResponse });

            const result = await service.searchVinyls('Pink Floyd');

            expect(mockedAxios.get).toHaveBeenCalledWith(
                'https://api.discogs.com/database/search',
                expect.objectContaining({
                    params: expect.objectContaining({
                        q: 'Pink Floyd',
                        type: 'release',
                        token: 'mock_discogs_token',
                    }),
                })
            );

            expect(result).toEqual([
                {
                    id: 123,
                    title: 'Abbey Road',
                    coverImage: 'https://image.com/abbey.jpg',
                    year: 1969,
                    genre: ['Rock'],
                },
                {
                    id: 456,
                    title: 'The Wall',
                    coverImage: 'https://image.com/wall.jpg',
                    year: 1979,
                    genre: ['Progressive Rock'],
                },
            ]);
        });

        it('should throw an HttpException if Discogs request fails', async () => {
            mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

            await expect(service.searchVinyls('test')).rejects.toThrow(
                new HttpException(
                    'Failed to fetch Discogs data',
                    HttpStatus.BAD_REQUEST
                )
            );
        });
    });

    describe('getVinylDetails', () => {
        it('should return a DiscogsVinylDetailsDto mapped from API data', async () => {
            const mockApiResponse: DiscogsDetailsResponse = {
                id: 249504,
                title: 'Dark Side of the Moon',
                notes: 'Classic album by Pink Floyd.',
                artists: [{ name: 'Pink Floyd' }],
                images: [{ uri: 'https://image.com/darkside.jpg' }],
            } as any;

            mockedAxios.get.mockResolvedValueOnce({ data: mockApiResponse });

            const result = await service.getVinylDetails(249504);

            expect(mockedAxios.get).toHaveBeenCalledWith(
                'https://api.discogs.com/releases/249504',
                expect.objectContaining({
                    params: { token: 'mock_discogs_token' },
                })
            );

            expect(result.title).toBe('Dark Side of the Moon');
            expect(result.authorName).toBe('Pink Floyd');
            expect(result.description).toBe('Classic album by Pink Floyd.');
            expect(result.image).toBe('https://image.com/darkside.jpg');
            expect(typeof result.price).toBe('number');
        });

        it('should fallback to default values if missing fields', async () => {
            const mockApiResponse: DiscogsDetailsResponse = {
                id: 111,
                title: 'Unknown Album',
                notes: undefined,
                artists: [],
                images: [],
            } as any;

            mockedAxios.get.mockResolvedValueOnce({ data: mockApiResponse });

            const result = await service.getVinylDetails(111);

            expect(result.authorName).toBe('Unknown Artist');
            expect(result.description).toBe('Imported from Discogs');
            expect(result.image).toBeUndefined();
        });

        it('should throw an HttpException if API call fails', async () => {
            mockedAxios.get.mockRejectedValueOnce(
                new Error('Discogs not reachable')
            );

            await expect(service.getVinylDetails(123)).rejects.toThrow(
                new HttpException(
                    'Failed to fetch Discogs record details',
                    HttpStatus.BAD_REQUEST
                )
            );
        });
    });
});
