import { Test, TestingModule } from "@nestjs/testing";
import { AlbumController } from "../album.controller";
import { IAlbumService } from "../../service/interface/IAlbumService.interface";
import { AlbumDto } from "../../model/dto/album.dto";
import { CreateAlbumDto } from "../../model/dto/createAlbum.dto";
import { UpdateAlbumDto } from "../../model/dto/updateAlbum.dto";
import { BadRequestException } from "@nestjs/common";

describe("AlbumController", () => {
    let controller: AlbumController;
    let service: IAlbumService;

    const mockAlbum: AlbumDto = {
        title: "Abbey Road",
        authorName: "The Beatles",
        description: "Classic album",
        price: 29.99,
        image: "cover.jpg",
        averageScore: 4.8,
        createdAt: new Date(),
    };

    const mockAlbumService = {
        findAll: jest.fn().mockResolvedValue([mockAlbum]),
        findOne: jest.fn().mockResolvedValue(mockAlbum),
        createAlbum: jest.fn().mockResolvedValue(mockAlbum),
        updateAlbum: jest
            .fn()
            .mockResolvedValue({ ...mockAlbum, title: "Updated Title" }),
        deleteAlbum: jest
            .fn()
            .mockResolvedValue({ message: "Album deleted successfully" }),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AlbumController],
            providers: [{ provide: IAlbumService, useValue: mockAlbumService }],
        }).compile();

        controller = module.get<AlbumController>(AlbumController);
        service = module.get<IAlbumService>(IAlbumService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it("should return all albums", async () => {
        const result = await controller.getAll();
        expect(result).toEqual([mockAlbum]);
        expect(service.findAll).toHaveBeenCalledTimes(1);
    });

    it("should return one album by id", async () => {
        const id = "uuid-123";
        const result = await controller.getOne(id);
        expect(result).toEqual(mockAlbum);
        expect(service.findOne).toHaveBeenCalledWith(id);
    });

    it("should create a new album", async () => {
        const dto: CreateAlbumDto = {
            title: "Abbey Road",
            authorName: "The Beatles",
            price: 29.99,
        };
        const result = await controller.createAlbum(dto);
        expect(result).toEqual(mockAlbum);
        expect(service.createAlbum).toHaveBeenCalledWith(dto);
    });

    it("should update an album", async () => {
        const id = "uuid-123";
        const dto: UpdateAlbumDto = { title: "Updated Title" };
        const result = await controller.updateAlbum(id, dto);
        expect(result.title).toBe("Updated Title");
        expect(service.updateAlbum).toHaveBeenCalledWith(id, dto);
    });

    it("should throw BadRequestException when no fields provided for update", async () => {
        const id = "uuid-123";
        const dto: UpdateAlbumDto = {};
        await expect(controller.updateAlbum(id, dto)).rejects.toThrow(
            BadRequestException
        );
    });

    it("should delete an album", async () => {
        const id = "uuid-123";
        const result = await controller.deleteAlbum(id);
        expect(result).toEqual({ message: "Album deleted successfully" });
        expect(service.deleteAlbum).toHaveBeenCalledWith(id);
    });
});
