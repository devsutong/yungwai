document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('listingsContainer');
    const citySelect = document.getElementById('citySelect');
    const townSelect = document.getElementById('townSelect');
    const localitySelect = document.getElementById('localitySelect');
    const areaSelect = document.getElementById('areaSelect');
    const resetBtn = document.getElementById('resetBtn');

    let allListings = [];

    // 1. Fetch Data
    fetch('listings.json')
        .then(response => response.json())
        .then(data => {
            allListings = data;
            renderListings(allListings);
            populateDropdown(citySelect, 'city', allListings);
        })
        .catch(err => console.error('Error loading listings:', err));


    // 2. Render Cards (Updated with Carousel Logic)
    function renderListings(listings) {
        container.innerHTML = '';
        if (listings.length === 0) {
            container.innerHTML = '<p class="no-results">No properties found matching your criteria.</p>';
            return;
        }

        listings.forEach(item => {
            // A. Generate Image Slides HTML
            let imagesHtml = '';
            // Ensure item.images exists and is an array before mapping
            if (item.images && Array.isArray(item.images) && item.images.length > 0) {
                item.images.forEach((imgUrl, index) => {
                    // The first image gets the 'active' class to be visible initially
                    const activeClass = index === 0 ? 'active' : '';
                    imagesHtml += `<img src="${imgUrl}" class="slide ${activeClass}" alt="${item.type} image ${index + 1}">`;
                });
            } else {
                // Fallback placeholder if no images exist in JSON
                imagesHtml = `<img src="https://placehold.co/600x400?text=No+Image" class="slide active" alt="No image">`;
            }

            // B. Generate Buttons HTML (Only if more than 1 image)
            let buttonsHtml = '';
            if (item.images && item.images.length > 1) {
                // We use data-carousel-id so the button knows which carousel it belongs to
                buttonsHtml = `
                    <button class="carousel-btn prev" data-carousel-id="carousel-${item.id}">&#10094;</button>
                    <button class="carousel-btn next" data-carousel-id="carousel-${item.id}">&#10095;</button>
                `;
            }

            const card = document.createElement('div');
            card.className = 'card';
            // C. Inject Carousel Structure
            card.innerHTML = `
                <div class="carousel-container" id="carousel-${item.id}">
                    <div class="carousel-slides">
                        ${imagesHtml}
                    </div>
                    ${buttonsHtml}
                </div>
                <div class="card-content">
                    <span class="badge ${item.type.toLowerCase()}">${item.type}</span>
                    <h3>${item.rent}</h3>
                    <p class="location"><strong>${item.town}</strong>, ${item.locality}</p>
                    <p class="area-detail">${item.area}, ${item.city}</p>
                    <p class="desc">${item.description}</p>
                    <button class="contact-btn">Contact Owner</button>
                </div>
            `;
            container.appendChild(card);
        });
    }

    // 3. Carousel Interaction Logic (Event Delegation)
    // We attach one listener to the main container instead of every single button
    container.addEventListener('click', (e) => {
        // Check if the clicked element is a carousel button
        if (!e.target.classList.contains('carousel-btn')) return;

        const btn = e.target;
        const carouselId = btn.dataset.carouselId;
        const carouselContainer = document.getElementById(carouselId);
        const slides = carouselContainer.querySelectorAll('.slide');
        
        // Find index of currently active slide
        let activeIndex = Array.from(slides).findIndex(slide => slide.classList.contains('active'));

        // Remove active class from current
        slides[activeIndex].classList.remove('active');

        // Calculate next index based on button type
        if (btn.classList.contains('next')) {
            // Modulo (%) operator makes it loop back to 0 if at the end
            activeIndex = (activeIndex + 1) % slides.length;
        } else {
             // Logic to handle going backward past 0 to the last item
            activeIndex = (activeIndex - 1 + slides.length) % slides.length;
        }

        // Add active class to new slide
        slides[activeIndex].classList.add('active');
    });


    // --- Standard Dropdown Logic (Unchanged from previous version) ---

    function populateDropdown(selectElement, key, dataSet) {
        selectElement.innerHTML = selectElement.options[0].outerHTML;
        const uniqueValues = [...new Set(dataSet.map(item => item[key]))].filter(Boolean).sort();
        uniqueValues.forEach(val => {
            const option = document.createElement('option');
            option.value = val;
            option.textContent = val;
            selectElement.appendChild(option);
        });
        selectElement.disabled = uniqueValues.length === 0;
    }

    citySelect.addEventListener('change', () => {
        const selectedCity = citySelect.value;
        const filtered = allListings.filter(item => item.city === selectedCity);
        resetDropdowns([townSelect, localitySelect, areaSelect]);
        if (selectedCity) {
            populateDropdown(townSelect, 'town', filtered);
            renderListings(filtered);
        } else {
            renderListings(allListings);
        }
    });

    townSelect.addEventListener('change', () => {
        const selectedCity = citySelect.value;
        const selectedTown = townSelect.value;
        const filtered = allListings.filter(item => item.city === selectedCity && item.town === selectedTown);
        resetDropdowns([localitySelect, areaSelect]);
        if (selectedTown) {
            populateDropdown(localitySelect, 'locality', filtered);
            renderListings(filtered);
        }
    });

    localitySelect.addEventListener('change', () => {
        const filtered = allListings.filter(item => 
            item.city === citySelect.value && 
            item.town === townSelect.value &&
            item.locality === localitySelect.value
        );
        resetDropdowns([areaSelect]);
        if (localitySelect.value) {
            populateDropdown(areaSelect, 'area', filtered);
            renderListings(filtered);
        }
    });

    areaSelect.addEventListener('change', () => {
        const filtered = allListings.filter(item => 
            item.city === citySelect.value && 
            item.town === townSelect.value &&
            item.locality === localitySelect.value &&
            item.area === areaSelect.value
        );
        renderListings(filtered);
    });

    resetBtn.addEventListener('click', () => {
        citySelect.value = "";
        resetDropdowns([townSelect, localitySelect, areaSelect]);
        renderListings(allListings);
    });

    function resetDropdowns(elements) {
        elements.forEach(el => {
            el.innerHTML = el.options[0].outerHTML;
            el.disabled = true;
        });
    }
});