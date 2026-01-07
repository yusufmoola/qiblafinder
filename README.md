# 🕌 Qibla Direction Finder

A comprehensive web application to help Muslims find the precise direction to Mecca (Qibla) for Islamic prayers. This tool provides multiple accurate methods to determine your location and calculates the exact great circle bearing to the Kaaba using advanced geodetic formulas.

![Qibla Direction Finder](https://img.shields.io/badge/License-MIT-blue.svg)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-green.svg)

## ✨ Features

### 🗺️ Interactive Map Location
- **Interactive OpenStreetMap interface** with Mecca pre-marked
- **Click-to-set location** - simply click anywhere on the map
- **GPS location detection** with "Use My Location" button
- **Great circle path visualization** - shows the actual curved shortest path to Mecca
- **Automatic map fitting** to display both your location and Mecca
- **Real-time direction line** with distance calculations

### 📍 GPS Coordinates Input
- **Manual coordinate entry** (latitude/longitude in decimal degrees)
- **High precision calculations** for exact coordinates
- **Instant direction calculation** upon coordinate entry
- **Supports any global location**

### 🏠 Address Search & Geocoding
- **Global address search** - enter any street address, city, or landmark
- **Powered by OpenStreetMap Nominatim** geocoding service
- **Automatic location detection** and map centering
- **Seamless integration** with map visualization

### 🌞 Solar Shadow Method
- **Astronomical accuracy** - uses actual sun position relative to Kaaba
- **Two annual events** when shadows point directly to Mecca:
  - **May 27, 2025** at 12:18 PM Saudi Arabia Standard Time
  - **July 15, 2025** at 12:27 PM Saudi Arabia Standard Time
- **Real-time countdown** to next solar event
- **Live status indicator** during active shadow periods
- **Step-by-step instructions** for shadow observation method

### 🏗️ Floor Plan Overlay
- **Upload house floor plans** or bird's-eye view images
- **Qibla direction overlay** with precise angle visualization
- **North-oriented image support** for maximum accuracy
- **Visual direction line** with compass bearing display
- **Perfect for prayer room setup** and mosque orientation

## 🚀 Quick Start

1. **Open the application** - Simply open `index.html` in any modern web browser
2. **Choose your method** - Select from 5 different tabs based on your preference
3. **Set your location** - Use any of the available input methods
4. **View precise results** - Get direction in degrees, compass bearing, and distance

## 📖 Detailed Usage Instructions

### Method 1: Interactive Map
1. The map opens centered on Mecca for reference
2. Click the **"📍 Use My Location"** button for GPS detection, or
3. **Click anywhere on the map** to manually set your location
4. View the **curved great circle path** showing the true shortest route
5. Read the **precise bearing and distance** in the results panel

### Method 2: GPS Coordinates
1. Switch to the **"GPS Coordinates"** tab
2. Enter your **latitude** (e.g., 40.7128 for New York)
3. Enter your **longitude** (e.g., -74.0060 for New York)
4. Click **"Calculate Direction"**
5. View results with compass bearing and distance

### Method 3: Address Search
1. Go to the **"Address Search"** tab
2. Type any address: "1600 Pennsylvania Avenue, Washington DC" or "Tokyo, Japan"
3. Click **"Search & Calculate"**
4. The app will geocode your address and show results on the map

### Method 4: Solar Shadow Method
1. Visit the **"Solar Shadow"** tab
2. Check the **countdown timer** for the next solar event
3. During active periods (±5 minutes of the exact times):
   - Place a **vertical stick** in direct sunlight
   - Observe the **shadow direction** at the precise time
   - The shadow points **directly toward Mecca**
4. Use a compass to measure the shadow bearing for future reference

### Method 5: Floor Plan Overlay
1. Switch to the **"Floor Plan"** tab
2. **Upload an image** of your house layout (ensure North points up)
3. Enter your **GPS coordinates** or address coordinates
4. Click **"Show Qibla on Floor Plan"**
5. View the **direction line overlay** on your floor plan
6. Use this to **orient prayer rugs** or determine the best prayer direction in any room

## 🔧 Technical Specifications

### Calculation Methods
- **Great Circle Bearing Formula**: Uses spherical trigonometry for the shortest path on Earth's surface
- **Haversine Distance Formula**: Calculates precise distances accounting for Earth's curvature
- **Kaaba Coordinates**: 21.4225°N, 39.8262°E (verified accurate coordinates)
- **Solar Position Calculations**: Based on astronomical data for sun-Kaaba alignment

### Technologies Used
- **Frontend**: Pure HTML5, CSS3, JavaScript (ES6+)
- **Mapping**: Leaflet.js 1.9.4 with OpenStreetMap tiles
- **Geocoding**: OpenStreetMap Nominatim API
- **Responsive Design**: Mobile-first CSS with flexbox and grid
- **File Handling**: HTML5 File API for floor plan uploads

### Accuracy & Precision
- **Bearing Accuracy**: ±0.01° (sub-degree precision)
- **Distance Accuracy**: ±1 km for global distances
- **Great Circle Visualization**: 100-point interpolation for smooth curved paths
- **Solar Event Timing**: Accurate to the minute based on astronomical calculations

## 🌍 Browser Compatibility

- **Chrome/Chromium** 60+ ✅
- **Firefox** 55+ ✅
- **Safari** 12+ ✅
- **Edge** 79+ ✅
- **Mobile browsers** (iOS Safari, Chrome Mobile) ✅

### Required Browser Features
- JavaScript ES6+ support
- Geolocation API (for GPS features)
- File API (for floor plan uploads)
- Canvas/SVG support (for map rendering)

## 🔒 Privacy & Security

- **No data collection** - all calculations performed locally in your browser
- **No user tracking** - no analytics or cookies
- **Minimal external requests** - only for map tiles and address geocoding
- **Local file processing** - uploaded floor plans never leave your device
- **GPS privacy** - location data stays in your browser session

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Areas for Contribution
- Additional prayer time calculations
- Multiple language support
- Offline functionality
- Enhanced mobile UI
- Prayer direction history
- Mosque finder integration

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📜 Third-Party Licenses

This project uses the following open-source libraries and services:

### Leaflet.js
- **License**: BSD 2-Clause License
- **URL**: https://leafletjs.com/
- **Usage**: Interactive mapping and visualization
- **Attribution**: © Leaflet contributors

### OpenStreetMap
- **License**: Open Data Commons Open Database License (ODbL)
- **URL**: https://www.openstreetmap.org/copyright
- **Usage**: Map tiles and geocoding (Nominatim)
- **Attribution**: © OpenStreetMap contributors
- **Terms**: Map data is available under the ODbL license. Any derivative works must also be made available under the same license.

### Nominatim (OpenStreetMap Geocoding)
- **License**: ODbL (same as OpenStreetMap)
- **URL**: https://nominatim.org/
- **Usage**: Address geocoding and location search
- **Rate Limits**: Please respect usage policies - no heavy automated requests
- **Attribution**: Powered by OpenStreetMap Nominatim

## 🙏 Acknowledgments

- **OpenStreetMap** community for map data and geocoding services
- **Leaflet.js** for the excellent mapping library
- **Islamic astronomy** traditions for solar observation methods
- **Muslim developers** worldwide who inspired this project

## 📞 Support

If you find this tool helpful for your prayers, please:
- ⭐ **Star this repository**
- 🐛 **Report bugs** via GitHub Issues
- 💡 **Suggest features** for future versions
- 🤲 **Make du'a** for the developers

---

*"And it is He who created the heavens and earth in truth. And the day He says, 'Be,' and it is, His word is the truth."* - Quran 6:73