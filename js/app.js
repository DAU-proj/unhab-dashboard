var map=L.map('map').setView([-22,17],6);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

var cluster=L.markerClusterGroup();
var rawData;

fetch('data/namibia_dashboard.geojson')
.then(r=>r.json())
.then(data=>{
    rawData=data;
    initMap(data);
    initFilters(data);
    updateDashboard(data);
});

function initMap(data){
    cluster.clearLayers();
    var layer=L.geoJSON(data,{
        onEachFeature:(f,l)=>l.bindPopup(f.properties.un_dashboard_popup_html)
    });
    cluster.addLayer(layer);
    map.addLayer(cluster);
}

function initFilters(data){
    let regions=[...new Set(data.features.map(f=>f.properties.Region))];
    let types=[...new Set(data.features.map(f=>f.properties["Type of the facility"]))];

    regions.forEach(r=>{
        regionFilter.innerHTML+=`<option value="${r}">${r}</option>`;
    });

    types.forEach(t=>{
        typeFilter.innerHTML+=`<option value="${t}">${t}</option>`;
    });
}

document.querySelectorAll("select").forEach(el=>{
    el.addEventListener("change",applyFilters);
});

function applyFilters(){
    let region=regionFilter.value;
    let type=typeFilter.value;
    let status=statusFilter.value;

    let filtered=rawData.features.filter(f=>{
        return (!region||f.properties.Region==region) &&
               (!type||f.properties["Type of the facility"]==type) &&
               (!status||f.properties["Is the facility functional?"]==status);
    });

    let newData={type:"FeatureCollection",features:filtered};
    initMap(newData);
    updateDashboard(newData);
}

function updateDashboard(data){
    let total=data.features.length;
    let functional=data.features.filter(f=>f.properties["Is the facility functional?"]=="Yes").length;
    let nonFunctional=total-functional;

    document.getElementById("stats").innerHTML=
    `Total: ${total}<br>Functional: ${functional}<br>Not Functional: ${nonFunctional}`;

    new Chart(document.getElementById("chart"),{
        type:'pie',
        data:{
            labels:['Functional','Not Functional'],
            datasets:[{data:[functional,nonFunctional]}]
        }
    });
}
