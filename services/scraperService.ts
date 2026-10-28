'use server'

import { env } from "@/lib/env";
import { Review } from '@/lib/types';
import { Beer } from '@prisma/client';
import * as cheerio from 'cheerio';

export async function scrapeReviews(): Promise<Review[]> {
    const $ = await cheerio.fromURL(env.VENUE);
    const mainStream = $('#main-stream');
    const reviews: Review[] = [];

    mainStream.find('.item').each((_, el) => {
        const avatar = $(el).find('.avatar-holder').find('a');
        const checkin = $(el).find('.checkin');
        const textLinks = checkin.find('.text').find('a');

        const avatarHref = avatar.attr('href') ?? '';
        const avatarName = avatarHref.replace('/user/', '').trim();
        const avatarUrl = avatar.find('img').attr('src') ?? '';
        const beerName = textLinks.eq(1).text().trim();
        const beerBrewery = textLinks.eq(2).text().trim();
        const beerUrl = checkin.find('.label').find('img').attr('src') ?? '';
        const rating = Number(checkin.find('.caps').attr('data-rating') ?? 0);
        const venue = textLinks.eq(3).text().trim();
        const date = checkin.find('.time').text().trim();
        const photo = checkin.find('.photo').find('img').first().attr('src') ?? undefined;

        if (!avatarName || !beerName || !beerBrewery || !venue) {
            return;
        }

        reviews.push({
            avatarName,
            avatarUrl,
            beerName,
            beerBrewery,
            beerUrl,
            rating,
            venue,
            date,
            photo,
        });
    });

    return reviews;
}


export async function scrapeBeerDetails(beerUrl: string) {
    const $ = await cheerio.fromURL(beerUrl);
    const content = $('.content');

    const image = content.find('.image-big').find('img').attr('src') ?? '';
    const name = content.find('.basic').find('.name').find('h1').text().trim();
    const brewery = content.find('.basic').find('.name').find('a').text().trim();
    const type = content.find('.basic').find('.name').find('.style').text().trim();
    const abv = parseFloat(content.find('.details').find('.abv').text().replaceAll('\t', '').trim());
    const rawRating = content.find('.details').find('.num').text();
    const rating = Number(rawRating.replaceAll('\t', '').replace(/[()]/g, '')) || 0;
    const scrapedBeer: Beer = {
        url: beerUrl,
        name,
        image,
        brewery,
        type,
        abv,
        rating,
    };

    return scrapedBeer;
}