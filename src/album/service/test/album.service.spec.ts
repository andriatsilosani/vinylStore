import { Test, TestingModule } from "@nestjs/testing";
import { AlbumService } from "../album.service";
import { AlbumEntity } from "../../model/album.entity";
import { Repository } from "typeorm";
import { getRepositoryToken } from "@nestjs/typeorm";
import { BadRequestException, NotFoundException } from "@nestjs/common";
import { CreateAlbumDto } from "../../model/dto/createAlbum.dto";
import { UpdateAlbumDto } from "../../model/dto/updateAlbum.dto";
import { AlbumDto } from "../../model/dto/album.dto";

describe("AlbumService", () => {
    let service: AlbumService;
    let repository: jest.Mocked<Repository<AlbumEntity>>;

    const mockAlbumEntity: AlbumEntity = {
        id: "uuid-123",
        title: "Abbey Road",
        authorName: "The Beatles",
        description: "Classic Beatles album",
        price: 29.99,
        image: "cover.jpg",
        averageScore: 4.8,
        createdAt: new Date(),
    };

    beforeEach(async () => {
        const mockRepo = {
            find: jest.fn(),
            findOne: jest.fn(),
            findOneBy: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            remove: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AlbumService,
                {
                    provide: getRepositoryToken(AlbumEntity),
                    useValue: mockRepo,
                },
            ],
        }).compile();

        service = module.get<AlbumService>(AlbumService);
        repository = module.get(getRepositoryToken(AlbumEntity));
    });

    afterEach(() => jest.clearAllMocks());

    it("should return all albums", async () => {
        repository.find.mockResolvedValue([mockAlbumEntity]);
        const result = await service.findAll();
        expect(result).toEqual([mockAlbumEntity]);
        expect(repository.find).toHaveBeenCalledTimes(1);
    });

    it("should return one album by id", async () => {
        repository.findOneBy.mockResolvedValue(mockAlbumEntity);
        const result = await service.findOne("uuid-123");
        expect(result).toEqual(mockAlbumEntity);
        expect(repository.findOneBy).toHaveBeenCalledWith({ id: "uuid-123" });
    });

    it("should throw NotFoundException if album not found", async () => {
        repository.findOneBy.mockResolvedValue(null);
        await expect(service.findOne("missing")).rejects.toThrow(
            NotFoundException
        );
    });

    it("should create and save a new album", async () => {
        const dto: CreateAlbumDto = {
            title: "New Album",
            authorName: "Artist",
            price: 25.5,
            description: "A test album",
            image: "img.jpg",
        };

        repository.findOne.mockResolvedValue(null);
        repository.create.mockReturnValue(mockAlbumEntity);
        repository.save.mockResolvedValue(mockAlbumEntity);

        const result = await service.createAlbum(dto);
        expect(result).toBeInstanceOf(AlbumDto);
        expect(repository.create).toHaveBeenCalled();
        expect(repository.save).toHaveBeenCalled();
    });

    it("should throw BadRequestException if missing required fields", async () => {
        const dto: any = { title: "", authorName: "", price: null };
        await expect(service.createAlbum(dto)).rejects.toThrow(
            BadRequestException
        );
    });

    it("should throw BadRequestException if duplicate title exists", async () => {
        const dto: CreateAlbumDto = {
            title: "Abbey Road",
            authorName: "The Beatles",
            price: 29.99,
        };
        repository.findOne.mockResolvedValue(mockAlbumEntity);
        await expect(service.createAlbum(dto)).rejects.toThrow(
            BadRequestException
        );
    });

    it("should update an existing album", async () => {
        const dto: UpdateAlbumDto = { title: "Updated Title", price: 20 };
        repository.findOneBy.mockResolvedValue(mockAlbumEntity);
        repository.save.mockResolvedValue({ ...mockAlbumEntity, ...dto });

        const result = await service.updateAlbum("uuid-123", dto);
        expect(result).toBeInstanceOf(AlbumDto);
        expect(repository.save).toHaveBeenCalled();
    });

    it("should throw NotFoundException when updating a missing album", async () => {
        repository.findOneBy.mockResolvedValue(null);
        await expect(service.updateAlbum("missing", {})).rejects.toThrow(
            NotFoundException
        );
    });

    it("should delete an album and return confirmation message", async () => {
        repository.findOneBy.mockResolvedValue(mockAlbumEntity);
        repository.remove.mockResolvedValue(mockAlbumEntity);

        const result = await service.deleteAlbum("uuid-123");
        expect(result).toEqual({ message: "Album Removed Successfully" });
        expect(repository.remove).toHaveBeenCalledWith(mockAlbumEntity);
    });

    it("should throw NotFoundException when deleting a missing album", async () => {
        repository.findOneBy.mockResolvedValue(null);
        await expect(service.deleteAlbum("missing")).rejects.toThrow(
            NotFoundException
        );
    });
});
