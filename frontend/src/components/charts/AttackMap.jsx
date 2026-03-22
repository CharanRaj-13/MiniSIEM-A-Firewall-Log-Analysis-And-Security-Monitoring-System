
// import { useEffect, useRef } from "react";
// import maplibregl from "maplibre-gl";
// import axios from "axios";
// import "maplibre-gl/dist/maplibre-gl.css";

// const SERVER_LOCATION = [80.2707, 13.0827]; // Chennai (change if needed)

// const AttackMap = ({ token }) => {

//     const mapContainer = useRef(null);
//     const map = useRef(null);
//     const markers = useRef([]);

//     useEffect(() => {

//         if (map.current) return;

//         map.current = new maplibregl.Map({
//             container: mapContainer.current,
//             style: "https://tiles.openfreemap.org/styles/liberty",
//             center: [0, 20],
//             zoom: 1.3
//         });

//     }, []);

//     const fetchAttackers = async () => {

//         try {

//             const res = await axios.get(
//                 "http://localhost:5000/api/dashboard/attack-map",
//                 {
//                     headers: { Authorization: `Bearer ${token}` }
//                 }
//             );

//             const attackers = res.data;

//             markers.current.forEach(m => m.remove());
//             markers.current = [];

//             const attackLines = [];

//             for (const attacker of attackers) {

//                 try {

//                     const geo = await axios.get(
//                         `http://ip-api.com/json/${attacker.src_ip}`
//                     );

//                     if (geo.data.status !== "success") continue;

//                     const attackerCoords = [geo.data.lon, geo.data.lat];

//                     // marker
//                     const marker = new maplibregl.Marker({ color: "#ef4444" })
//                         .setLngLat(attackerCoords)
//                         .setPopup(
//                             new maplibregl.Popup().setHTML(
//                                 `<b>${attacker.src_ip}</b><br>${geo.data.country}`
//                             )
//                         )
//                         .addTo(map.current);

//                     markers.current.push(marker);

//                     attackLines.push({
//                         type: "Feature",
//                         geometry: {
//                             type: "LineString",
//                             coordinates: [attackerCoords, SERVER_LOCATION]
//                         }
//                     });

//                 } catch {
//                     console.log("Geo lookup failed");
//                 }

//             }

//             const geojson = {
//                 type: "FeatureCollection",
//                 features: attackLines
//             };

//             if (map.current.getSource("attack-lines")) {
//                 map.current.getSource("attack-lines").setData(geojson);
//             } else {

//                 map.current.addSource("attack-lines", {
//                     type: "geojson",
//                     data: geojson
//                 });

//                 map.current.addLayer({
//                     id: "attack-lines-layer",
//                     type: "line",
//                     source: "attack-lines",
//                     paint: {
//                         "line-color": "#ef4444",
//                         "line-width": 2,
//                         "line-opacity": 0.7
//                     }
//                 });

//             }

//         } catch (err) {
//             console.error("Attack map error:", err);
//         }

//     };

//     useEffect(() => {

//         if (!token) return;

//         fetchAttackers();

//         const interval = setInterval(fetchAttackers, 10000);

//         return () => clearInterval(interval);

//     }, [token]);

//     return (
//         <div
//             ref={mapContainer}
//             style={{
//                 width: "100%",
//                 height: "420px",
//                 borderRadius: "12px",
//                 overflow: "hidden"
//             }}
//         />
//     );
// };

// export default AttackMap;


import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import axios from "axios";
import "maplibre-gl/dist/maplibre-gl.css";

const SERVER_LOCATION = [80.2707, 13.0827]; // Chennai

const AttackMap = ({ token }) => {

    const mapContainer = useRef(null);
    const map = useRef(null);
    const markers = useRef([]);

    useEffect(() => {

        if (map.current) return;

        map.current = new maplibregl.Map({
            container: mapContainer.current,
            style: "https://tiles.openfreemap.org/styles/liberty",
            center: SERVER_LOCATION,   // center map on your server
            zoom: 3
        });

        // Add server marker
        new maplibregl.Marker({ color: "#3b82f6", scale: 1.4 })
            .setLngLat(SERVER_LOCATION)
            .setPopup(
                new maplibregl.Popup().setHTML(
                    "<b>Your Server</b><br>Chennai, India"
                )
            )
            .addTo(map.current);

    }, []);

    const fetchAttackers = async () => {

        try {

            const res = await axios.get(
                "http://localhost:5000/api/dashboard/attack-map",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            const attackers = res.data;

            // remove old markers
            markers.current.forEach(m => m.remove());
            markers.current = [];

            const attackLines = [];

            for (const attacker of attackers) {

                try {

                    const geo = await axios.get(
                        `http://ip-api.com/json/${attacker.src_ip}`
                    );

                    if (geo.data.status !== "success") continue;

                    const attackerCoords = [geo.data.lon, geo.data.lat];

                    // attacker marker
                    const marker = new maplibregl.Marker({ color: "#ef4444" })
                        .setLngLat(attackerCoords)
                        .setPopup(
                            new maplibregl.Popup().setHTML(
                                `<b>${attacker.src_ip}</b><br>${geo.data.country}`
                            )
                        )
                        .addTo(map.current);

                    markers.current.push(marker);

                    attackLines.push({
                        type: "Feature",
                        geometry: {
                            type: "LineString",
                            coordinates: [attackerCoords, SERVER_LOCATION]
                        }
                    });

                } catch {
                    console.log("Geo lookup failed");
                }

            }

            const geojson = {
                type: "FeatureCollection",
                features: attackLines
            };

            if (map.current.getSource("attack-lines")) {

                map.current.getSource("attack-lines").setData(geojson);

            } else {

                map.current.addSource("attack-lines", {
                    type: "geojson",
                    data: geojson
                });

                map.current.addLayer({
                    id: "attack-lines-layer",
                    type: "line",
                    source: "attack-lines",
                    paint: {
                        "line-color": "#ef4444",
                        "line-width": 2,
                        "line-opacity": 0.7
                    }
                });

            }

        } catch (err) {
            console.error("Attack map error:", err);
        }

    };

    useEffect(() => {

        if (!token) return;

        fetchAttackers();

        const interval = setInterval(fetchAttackers, 10000);

        return () => clearInterval(interval);

    }, [token]);

    return (
        <div
            ref={mapContainer}
            style={{
                width: "100%",
                height: "420px",
                borderRadius: "12px",
                overflow: "hidden"
            }}
        />
    );
};

export default AttackMap;