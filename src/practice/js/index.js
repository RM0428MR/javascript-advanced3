import { $axios } from './axiosHelper.js';
import { createErrorElement, createElements } from './createElement.js';

window.addEventListener('DOMContentLoaded', () => {
  const listElement = document.getElementById('list');

  const renderError = (message) => {
    listElement.appendChild(createErrorElement(message));
  };

  listElement.innerHTML = '';

  $axios('https://pokeapi.co/api/v2/pokemon/?limit=151')
    .then(({ data: listData }) => {
      return Promise.all(
        listData.results.map((pokemon) => {
          return $axios(pokemon.url)
            .then(({ data: pokemonData }) => {
              return $axios(pokemonData.species.url)
                .then(({ data: speciesData }) => {
                  const jaName = speciesData.names.find(
                    (name) => name.language.name === 'ja'
                  )?.name || pokemonData.name;

                  return {
                    id: pokemonData.id,
                    name: jaName,
                    image: pokemonData.sprites.other['official-artwork'].front_default,
                  };
                })
                .catch(() => {
                  listElement.appendChild(
                    createErrorElement('種族情報の取得に失敗しました。')
                  );
                  return null;
                });
            })
            .catch(() => {
              listElement.appendChild(
                createErrorElement('ポケモン詳細の取得に失敗しました。')
              );
              return null;
            });
        })
      );
    })
    .then((pokemonList) => {
      const validPokemonList = pokemonList.filter(Boolean);

      if (validPokemonList.length === 0) {
        listElement.appendChild(
          createErrorElement('ポケモンデータの取得に失敗しました。')
        );
        return;
      }

      validPokemonList.sort((a, b) => a.id - b.id);

      const pokemonHtml = validPokemonList.map((pokemon) => {
        return `
          <li class="list-item">
            <div class="character">
              <img
                src="${pokemon.image}"
                alt="${pokemon.name}"
                width="475"
                height="475"
                class="character__img"
              >
            </div>
            <p class="character__name">${pokemon.name}</p>
          </li>
        `;
      }).join('');

      const pokemonFragment = createElements(pokemonHtml);
      listElement.appendChild(pokemonFragment);
    })
    .catch(() => {
      listElement.appendChild(
        createErrorElement('エラーが発生しました。時間をおいて再度お試しください。')
      );
    });
});
