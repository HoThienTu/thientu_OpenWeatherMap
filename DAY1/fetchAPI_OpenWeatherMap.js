const API_KEY = "c6ff2b380ec1bd6408e15881491ae3a5"; 

// Khai báo các biến DOM cần tương tác
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const locationName = document.getElementById("location-name");
const currentTime = document.getElementById("current-time");
const temperature = document.getElementById("temperature");
const weatherIcon = document.getElementById("weather-icon");
const weatherCondition = document.getElementById("weather-condition");
const feelsLike = document.getElementById("feels-like");
const windSpeed = document.getElementById("wind-speed");
const humidity = document.getElementById("humidity");
const visibility = document.getElementById("visibility");
const pressure = document.getElementById("pressure");
const hourlyList = document.getElementById("hourly-list");

// Hàm thay đổi hình nền dựa theo nhóm trạng thái thời tiết thực tế
function changeDynamicBackground(weatherMain) {
    let imageUrl = "";

    // Lựa chọn bộ ảnh nền chất lượng cao tương ứng từng loại thời tiết
    switch (weatherMain) {
        case "Clear": // Trời quang đãng
            imageUrl = "https://images.unsplash.com/photo-1506588345361-5e12b784084e?q=80&w=1920&auto=format&fit=crop";
            break;
        case "Clouds": // Trời nhiều mây
            imageUrl = "https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=80&w=1920&auto=format&fit=crop";
            break;
        case "Rain": // Trời mưa lớn / mưa phùn
        case "Drizzle":
            imageUrl = "https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?q=80&w=1920&auto=format&fit=crop";
            break;
        case "Thunderstorm": // Dông bão, sấm sét
            imageUrl = "https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?q=80&w=1920&auto=format&fit=crop";
            break;
        case "Snow": // Tuyết rơi
            imageUrl = "https://images.unsplash.com/photo-1491002052546-bf38f186af56?q=80&w=1920&auto=format&fit=crop";
            break;
        case "Mist": // Sương mù độc đáo
        case "Smoke":
        case "Haze":
        case "Fog":
            imageUrl = "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?q=80&w=1920&auto=format&fit=crop";
            break;
        default: // Mặc định nếu gặp hiện tượng lạ khác
            imageUrl = "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?q=80&w=1920&auto=format&fit=crop";
    }

    // Đổi hình nền cho thẻ body một cách mượt mà
    document.body.style.backgroundImage = `url('${imageUrl}')`;
}

// Hàm call API từ OpenWeatherMap
async function fetchWeatherDashboard(city) {
    if (!city) return;

    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&lang=vi&appid=${API_KEY}`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&lang=vi&appid=${API_KEY}`;

    try {
        const [resCurrent, resForecast] = await Promise.all([
            fetch(currentUrl),
            fetch(forecastUrl)
        ]);

        if (!resCurrent.ok || !resForecast.ok) {
            alert("Rất tiếc! Hệ thống không tìm thấy thành phố này. Bạn check lại chính tả nha!");
            return;
        }

        const currentData = await resCurrent.json();
        const forecastData = await resForecast.json();

        // Cập nhật giao diện hình nền động và thông tin
        changeDynamicBackground(currentData.weather[0].main);
        renderCurrentWeather(currentData);
        renderHourlyForecast(forecastData);

    } catch (err) {
        console.error("Đã xảy ra lỗi hệ thống:", err);
        alert("Lỗi kết nối mạng, vui lòng thử lại sau!");
    }
}

// Cập nhật thông tin thời tiết hiện tại lên các thẻ tương ứng
function renderCurrentWeather(data) {
    locationName.textContent = `${data.name}, ${data.sys.country}`;
    temperature.textContent = Math.round(data.main.temp);
    weatherCondition.textContent = data.weather[0].description;
    feelsLike.innerHTML = `<i class="fa-solid fa-temperature-half"></i> Cảm giác thực tế: ${Math.round(data.main.feels_like)}°C`;
    
    windSpeed.textContent = `${data.wind.speed} m/s`;
    humidity.textContent = `${data.main.humidity}%`;
    visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    pressure.textContent = `${data.main.pressure} hPa`;

    const iconCode = data.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

    const now = new Date();
    currentTime.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

// Cập nhật danh sách dự báo thời gian tiếp theo
function renderHourlyForecast(data) {
    hourlyList.innerHTML = "";

    // Lấy 8 khung giờ tiếp theo
    const nextHours = data.list.slice(0, 8);

    nextHours.forEach(item => {
        const timeObj = new Date(item.dt * 1000);
        const formatHour = timeObj.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        const tempVal = Math.round(item.main.temp);
        const iconCode = item.weather[0].icon;

        const boxHTML = `
            <div class="hourly-box">
                <p class="hourly-time">${formatHour}</p>
                <img src="https://openweathermap.org/img/wn/${iconCode}.png" alt="icon">
                <p class="hourly-temp">${tempVal}°C</p>
            </div>
        `;
        hourlyList.insertAdjacentHTML("beforeend", boxHTML);
    });
}

// Lắng nghe các tương tác tìm kiếm từ người dùng
searchBtn.addEventListener("click", () => {
    fetchWeatherDashboard(cityInput.value.trim());
});

cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        fetchWeatherDashboard(cityInput.value.trim());
    }
});

// Chạy khởi tạo ban đầu cho Hồ Chí Minh
window.addEventListener("DOMContentLoaded", () => {
    fetchWeatherDashboard("Ho Chi Minh City");
});