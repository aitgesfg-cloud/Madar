/**
 * Geolocation Module
 * Detects user location and provides personalized UI updates
 */

const Geo = {
    init() {
        const geoBtn = document.getElementById('geo-btn');
        if (geoBtn) {
            geoBtn.onclick = () => this.detect();
        }
        
        // Auto-detect if not already set (optional)
        const cached = localStorage.getItem('user_geo');
        if (cached) {
            this.updateUI(JSON.parse(cached));
        }
    },

    detect() {
        if (!navigator.geolocation) {
            showToast('المتصفح لا يدعم تحديد الموقع', 'error');
            return;
        }

        showToast('جاري تحديد موقعك...', 'info');

        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const { latitude, longitude } = pos.coords;
                try {
                    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=ar`);
                    const data = await res.json();
                    
                    const geoData = {
                        city: data.address.city || data.address.town || data.address.village || 'مجهول',
                        country: data.address.country || 'مجهول',
                        lat: latitude,
                        lng: longitude
                    };

                    localStorage.setItem('user_geo', JSON.stringify(geoData));
                    this.updateUI(geoData);
                    showToast(`مرحباً بك من ${geoData.city}!`, 'success');
                } catch (e) {
                    showToast('فشل الحصول على تفاصيل الموقع', 'error');
                }
            },
            (err) => {
                showToast('فشل تحديد الموقع الجغرافي', 'error');
            }
        );
    },

    updateUI(geo) {
        const welcomeEl = document.getElementById('dash-welcome');
        if (welcomeEl) {
            welcomeEl.textContent = `أهلاً بك من ${geo.city}!`;
        }
        
        const cityEl = document.getElementById('user-city');
        const countryEl = document.getElementById('user-country');
        
        if (cityEl) cityEl.textContent = geo.city;
        if (countryEl) countryEl.textContent = geo.country;
    }
};

window.Geo = Geo;
