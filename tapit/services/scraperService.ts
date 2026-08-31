'use server'

import * as cheerio from 'cheerio';

type Review = {
    avatar_name: string,
    avatar_url: string,
    beer_name: string,
    beer_brewery: string,
    beer_url: string,
    rating: number,
    venue: string,
    date: string,
    photo?: string
}

type Beer = {
    name: string,
    image_url: string,
    brewery_name: string,
    style: string,
    abv: string,
    rating: number,
    nr_of_reviews: number
}

export async function scrapeReview(): Promise<Review[]> {
    const $ = await cheerio.fromURL('https://untappd.com/v/hubben-2-1/1197894');
    const mainStream = $('#main-stream');
    const results: Review[] = [];

    mainStream.find('.item').each((_, el) => {
        const avatar = $(el).find('.avatar-holder').find('a');
        const checkin = $(el).find('.checkin');
        const textLinks = checkin.find('.text').find('a');

        const avatarHref = avatar.attr('href') ?? '';
        const avatar_name = avatarHref.replace('/user/', '').trim();
        const avatar_url = avatar.find('img').attr('src') ?? '';
        const beer_name = textLinks.eq(1).text().trim();
        const beer_brewery = textLinks.eq(2).text().trim();
        const beer_url = checkin.find('.label').find('img').attr('src') ?? '';
        const rating = Number(checkin.find('.caps').attr('data-rating') ?? 0);
        const venue = textLinks.eq(3).text().trim();
        const date = checkin.find('.time').text().trim();
        const photo = checkin.find('.photo').find('img').first().attr('src') ?? undefined;

        if (!avatar_name || !beer_name || !beer_brewery || !venue) {
            return;
        }

        results.push({
            avatar_name,
            avatar_url,
            beer_name,
            beer_brewery,
            beer_url,
            rating,
            venue,
            date,
            photo,
        });
    });

    return results;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function scrapeBeers(beer_urls: string[]): Promise<Beer[]> {
    const results: Beer[] = [];

    for (const [index, url] of beer_urls.entries()) {
        const $ = await cheerio.fromURL(url);
        const content = $('.content');

        const image_url = content.find('.image-big').find('img').attr('src') ?? '';
        const name = content.find('.basic').find('.name').find('h1').text().trim();
        const brewery_name = content.find('.basic').find('.name').find('a').text().trim();
        const style = content.find('.basic').find('.name').find('.style').text().trim();
        const abv = content.find('.details').find('.abv').text().replaceAll('\t', '').trim();
        const rawRating = content.find('.details').find('.num').text();
        const rating = Number(rawRating.replaceAll('\t', '').replace(/[()]/g, '')) || 0;
        const nr_of_reviews = Number(content.find('.details').find('.raters').text().replaceAll('\t', '').replace(' Ratings', '').trim()) || 0;

        results.push({
            name,
            image_url,
            brewery_name,
            style,
            abv,
            rating,
            nr_of_reviews,
        });

        if (index < beer_urls.length - 1) {
            await wait(1500);
        }
    }

    return results;
}