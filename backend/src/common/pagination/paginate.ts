import { BadRequestException } from '@nestjs/common';
import { FindManyOptions, FindOptionsOrder, ObjectLiteral, Repository } from 'typeorm';
import { PaginationDto } from './pagination.dto.js';

export interface Paginated<T> {
    data: T[];
    meta: {
        totalItems: number;
        itemCount: number;
        itemsPerPage: number;
        totalPages: number;
        currentPage: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}

export async function paginate<T extends ObjectLiteral>(
    repo: Repository<T>,
    { page, limit, skip, sortBy, order }: PaginationDto,
    options: Omit<FindManyOptions<T>, 'skip' | 'take'> = {},
): Promise<Paginated<T>> {
    let orderBy = options.order;

    if (sortBy) {
        const columns = repo.metadata.columns.map((column) => column.propertyName);

        if (!columns.includes(sortBy)) {
            throw new BadRequestException(`Cannot sort by "${sortBy}". Allowed fields: ${columns.join(', ')}`);
        }

        // The requested field takes priority; the default order stays as a tie-breaker
        const { [sortBy]: _, ...fallback } = (options.order ?? {}) as Record<string, unknown>;
        orderBy = { [sortBy]: order, ...fallback } as FindOptionsOrder<T>;
    }

    const [data, totalItems] = await repo.findAndCount({
        ...options,
        order: orderBy,
        skip,
        take: limit,
    });

    const totalPages = Math.ceil(totalItems / limit);

    return {
        data,
        meta: {
            totalItems,
            itemCount: data.length,
            itemsPerPage: limit,
            totalPages,
            currentPage: page,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
        },
    };
}
