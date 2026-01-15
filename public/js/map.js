
maptilersdk.config.apiKey = maptilerKey;
const map = new maptilersdk.Map({
    container: 'map', // container id
    style: maptilersdk.MapStyle.STREETS,
    center: [77.2088, 28.6139], // starting position [lng, lat]
    zoom: 9// starting zoom
});

console.log(coordinates)
map.on("load", () => {
    const coordinates = [77.2088, 28.6139]
    new maptilersdk.Marker({ color: "red" })
        .setLngLat(coordinates)
        .setPopup(new maptilersdk.Popup({ closeOnClick: 25 })
            .setHTML(
                '<h5>${coordinates.location}</h5><p>Exact location  will provided after booking </p>')
        )
        .addTo(map);
})
