const gallery = document.getElementById('artGallery');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
async function fetchObjectDetails(id) {
    try {
        const res = await fetch(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`);
        if (!res.ok) return null;
        return await res.json();
    } catch (e) {
        return null; 
    }
}

function createCard(art) {
    if (!art || !art.primaryImageSmall) return;

    const card = document.createElement('div');
    card.className = 'card fade-in'; 
    card.innerHTML = `
        <img src="${art.primaryImageSmall}" alt="${art.title}" loading="lazy">
        <div class="card-info">
            <p style="color:var(--accent); font-size: 0.65rem; letter-spacing: 2px; text-transform: uppercase;">
                ${art.classification || 'Art'}
            </p>
            <h3>${art.title}</h3>
            <p style="opacity: 0.7; font-size: 0.8rem;">${art.culture || 'Collection du Met'}</p>
        </div>
    `;
    card.onclick = () => window.open(art.objectURL, '_blank');
    gallery.appendChild(card);
}

async function loadGallery(query = 'Samurai') {
    gallery.innerHTML = `
        <div class="loader-container">
            <div class="custom-loader"></div>
            <p class="loader-text">Exploration des archives...</p>
        </div>`;
    
    try {
        const res = await fetch(`https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=${query}`);
        const data = await res.json();
        
        if (!data.objectIDs || data.objectIDs.length === 0) {
            gallery.innerHTML = '<p style="text-align:center; padding: 50px;">Aucun trésor trouvé pour cette recherche.</p>';
            return;
        }

        gallery.innerHTML = ''; 
        
        const ids = data.objectIDs.slice(0, 20);

        ids.forEach(async (id) => {
            const art = await fetchObjectDetails(id);
            if (art) {
                createCard(art);
            }
        });

    } catch (err) {
        gallery.innerHTML = `<p style="text-align:center; color: #ff4444; padding: 50px;">
            Impossible de contacter le musée. <br> 
            <small>(Erreur : ${err.message})</small>
        </p>`;
    }
}

searchBtn.addEventListener('click', () => loadGallery(searchInput.value));
searchInput.addEventListener('keypress', (e) => e.key === 'Enter' && loadGallery(searchInput.value)); 
document.addEventListener('DOMContentLoaded', () => loadGallery('Samurai'));