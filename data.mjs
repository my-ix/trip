import catalogue from './catalog/places.json' with {type:'json'};
import {publicPlaces} from './catalogue.mjs';
export const REVIEW_DATE='2026-12-03';
const guide='https://ebrochures.malaysia.travel/en/malaysia-travel-guide/';
const referencePoints={"Kuala Lumpur":{"lat":3.1478,"lng":101.6937},"Selangor":{"lat":3.2379,"lng":101.6831},"Negeri Sembilan":{"lat":2.7105,"lng":101.932},"Putrajaya":{"lat":2.936,"lng":101.689},"Melaka":{"lat":2.194,"lng":102.249},"Johor":{"lat":1.458,"lng":103.751},"Perak":{"lat":4.597,"lng":101.076},"Penang":{"lat":5.416,"lng":100.338},"Kedah":{"lat":6.371,"lng":99.672},"Perlis":{"lat":6.644,"lng":100.204},"Pahang":{"lat":3.807,"lng":103.327},"Terengganu":{"lat":5.335,"lng":103.137},"Kelantan":{"lat":6.132,"lng":102.239},"Sabah":{"lat":5.96,"lng":116.073},"Sarawak":{"lat":1.553,"lng":110.344},"Labuan":{"lat":5.286,"lng":115.261}};
export const states=[
 ['Kuala Lumpur','peninsula','Bukit Bintang or KLCC','City hotels and serviced apartments close to rail stations.'],
 ['Selangor','peninsula','Shah Alam or Petaling Jaya','Choose accommodation near the part of this large state you are visiting.'],
 ['Putrajaya','peninsula','Presint 1 or lakeside Putrajaya','Look for city hotels; check transport to each attraction.'],
 ['Negeri Sembilan','peninsula','Seremban or Port Dickson','City stays for heritage; coastal stays for beach time.'],
 ['Melaka','peninsula','Melaka historic centre','Walkable guesthouses and hotels; check parking and access.'],
 ['Johor','peninsula','Johor Bahru city centre','City hotels for this starter route; allow for traffic.'],
 ['Perak','peninsula','Ipoh Old Town','Heritage guesthouses or city hotels near the old town.'],
 ['Penang','peninsula','George Town','Walkable heritage stays; ask about stairs and parking.'],
 ['Kedah','langkawi','Pantai Cenang, Langkawi','Island hotels or registered homestays; check airport and ferry transfers.'],
 ['Perlis','peninsula','Kangar or Kuala Perlis','Small hotels and homestays; a car can make exploration easier.'],
 ['Pahang','peninsula','Kuantan','City or beach stays for this Kuantan-focused starter route.'],
 ['Terengganu','peninsula','Kuala Terengganu','City stays for heritage and markets; islands need a separate route.'],
 ['Kelantan','peninsula','Kota Bharu','City hotels and homestays near the town centre.'],
 ['Sabah','sabah','Kota Kinabalu','City stays for this route; reserve separate days for islands and mountain trips.'],
 ['Sarawak','sarawak','Kuching','Riverfront or city accommodation for this Kuching-focused collection.'],
 ['Labuan','labuan','Bandar Labuan','Town hotels with access to island transport.']
].map(([name,region,base,stay])=>({name,region,base,stay,source:guide,...referencePoints[name]}));

export const allPlaces=publicPlaces(catalogue,states);
export const places=allPlaces.filter(p=>!p.types.includes('Accommodation'));
export const accommodations=allPlaces.filter(p=>p.types.includes('Accommodation'));
