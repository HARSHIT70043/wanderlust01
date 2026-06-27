// Expect `maptoken` to be defined on the page (see views/listing/show.ejs)
const accessToken = typeof maptoken !== 'undefined' && maptoken ? maptoken : null;
if (!window.mapboxgl) {
    console.error('Mapbox GL JS is not loaded. Map will not work.');
} else if (accessToken) {
    mapboxgl.accessToken = accessToken;
} else {
    console.error('Mapbox token (maptoken) is not defined on the page. Map will not load.');
}

const coords = Array.isArray(listing && listing.geometry && listing.geometry.coordinates) && listing.geometry.coordinates.length === 2
    ? listing.geometry.coordinates
    : [77.2089, 28.6139];

const mapContainer = document.getElementById('map');
if (!mapContainer) {
    console.error('Map container element (#map) not found.');
} else if (!window.mapboxgl) {
    console.error('Mapbox GL JS is not loaded.');
} else {
    const map = new mapboxgl.Map({
        container: 'map',
        style: 'mapbox://styles/mapbox/streets-v11',
        center: coords,
        zoom: 9
    });

    map.on('load', () => {
        map.resize();
    });

    const popup = new mapboxgl.Popup({ offset: 25 })
        .setHTML(`
            <h4>${listing?.title || 'Listing'}</h4>
            <p>Exact location will be provided</p>
        `);

    new mapboxgl.Marker({ color: 'red' })
        .setLngLat(coords)
        .setPopup(popup)
        .addTo(map);
}
