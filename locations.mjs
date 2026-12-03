// Street addresses checked against the linked venue/government sources.
// The rest use the directory's named location and locality, not an invented postal address.
const addresses = {
  'Merdeka Square': ['Jalan Raja, Kuala Lumpur, Malaysia', 'https://www.visitselangor.com/dataran-merdeka-independence-square/'],
  'Jalan Alor': ['Jalan Alor, Bukit Bintang, 50200 Kuala Lumpur, Malaysia', 'https://www.malaysia.travel/explore/top-places-to-visit-in-kuala-lumpur'],
  'Islamic Arts Museum Malaysia': ['Jalan Lembah Perdana, 50480 Kuala Lumpur, Malaysia', 'https://iamm.org.my/visit-us'],
  'Batu Caves': ['Gombak, 68100 Batu Caves, Selangor, Malaysia', 'https://tourismkl.com/en/see/batu-caves/'],
  'Negeri Sembilan State Museum': ['Kompleks Taman Seni Budaya, Jalan Sungai Ujong, 70200 Seremban, Negeri Sembilan, Malaysia', 'https://lmns.ns.gov.my/index.php/bantuan/soalan-lazim'],
  'Langkawi SkyCab area': ['Cable Car Station, Oriental Village, Burau Bay, 07000 Langkawi, Kedah, Malaysia', 'https://panoramalangkawi.com/contact-us/'],
  'Terengganu State Museum': ['Bukit Losong, Kuala Terengganu, Terengganu, Malaysia', 'https://mbkt.terengganu.gov.my/en/visitors/places-interest/state-museum'],
  'Sabah State Museum': ['Jalan Muzium, 88300 Kota Kinabalu, Sabah, Malaysia', 'https://bip.sabah.gov.my/page.php?menu=SAMBUNGAN+SENARAI+KEUTAMAAN+NEGERI+SABAH&page=direktori&sub=KETUA-KETUA+JABATAN+NEGERI+SABAH'],
  'Borneo Cultures Museum': ['Jalan Tun Abang Haji Openg, Kuching, Sarawak, Malaysia', 'https://museum.sarawak.gov.my/web/subpage/webpage_view/169'],
  'Labuan War Cemetery': ['Jalan Tanjung Batu, 87000 Labuan, Malaysia', 'https://www.malaysia.travel/index.php/explore/the-labuan-war-cemetery-a-journey-through-north-borneo-s-history']
};

export function locationFor(place) {
  const verified = addresses[place.name];
  if (verified) return {address: verified[0], source: verified[1], label: 'Address'};
  // Area-level entries (food walks, beaches, towns) have no single street address.
  const parts = [place.name, place.city, place.state, 'Malaysia'];
  const address = [...new Set(parts)].join(', ');
  return {address, source: null, label: 'Location / area'};
}

export function placeMapUrl(place) {
  const {address} = locationFor(place);
  const query = address.startsWith(place.name) ? address : `${place.name}, ${address}`;
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
}
