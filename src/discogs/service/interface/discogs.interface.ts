import { DiscogsSearchResultDto } from "../../../vinyl/model/dto/discogs/searchResult.dto";
import { DiscogsVinylDetailsDto } from "../../../vinyl/model/dto/discogs/vinylDetails.dto";


export abstract class IDiscogsService {
    abstract searchVinyls(query: string): Promise<DiscogsSearchResultDto[]>;
    abstract getVinylDetails(id: number): Promise<DiscogsVinylDetailsDto>;
}
