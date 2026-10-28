import { Beer } from "@prisma/client";
import z from "zod";

/** Properties stored in the session token. */
export const SessionPayload = z.object({
    /** JWT subject/user id. */
    sub: z.string(),
    /** User Gamma ID. */
    gamma_id: z.uuidv4(),
    /** Groups the user belongs to. */
    groups: z.array(z.string()),
    /** Nickname of the user. */
    nickname: z.string(),
    /** URL to the user's profile picture. */
    picture: z.url().optional(),
    /** Expiration time of the session cookie as a timestamp in seconds. */
    exp: z.number(),
});

export type SessionPayload = z.infer<typeof SessionPayload>;
export type SessionProfile = Omit<SessionPayload, "exp">;

export type BeerItem = {
    name: string,
    beerUrl: string,
    imageUrl: string | undefined,
    breweryName: string,
    style: string,
    abv: string,
    rating: number,
    reviewCount: number
}

export type Review = {
    avatarName: string,
    avatarUrl: string,
    beerName: string,
    beerBrewery: string,
    beerUrl: string,
    rating: number,
    venue: string,
    date: string,
    photo?: string
}

export type GroupedBeer = {
    category: string,
    beers: Beer[]
}