import {addressText} from './catalogue.mjs';
export function locationFor(place){return {address:addressText(place.address),source:place.address.sourceUrl||null,label:place.address.isArea?'Location / area':'Address'};}
export function placeMapUrl(place){const {address}=locationFor(place);const query=address.startsWith(place.name)?address:place.name+', '+address;return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);}
