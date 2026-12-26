/**
 * Everything the page knows about the movies.
 * Counts come from the Letterboxd export behind the original profile.
 */
const CINEMA = {
    total: 819,

    decades: [
        { label: 'Before 1980', short: '<1980', count: 14 },
        { label: '1980s', short: '80s', count: 44 },
        { label: '1990s', short: '90s', count: 72 },
        { label: '2000s', short: '00s', count: 161 },
        { label: '2010s', short: '10s', count: 304, recent: true },
        { label: '2020s', short: '20s', count: 224, recent: true }
    ],

    // Movies can hold more than one genre, so these add up to more than 819.
    // `top` is the highest IMDb-rated among the ones watched, not a personal ranking.
    genres: [
        { name: 'Drama', count: 256, color: '#77cde2', top: ['Forrest Gump', 'Saving Private Ryan', 'The Silence of the Lambs'] },
        { name: 'Comedy', count: 248, color: '#ffda62', top: ['Forrest Gump', 'Pulp Fiction', 'Back to the Future'] },
        { name: 'Action', count: 144, color: '#ff663f', top: ['The Return of the King', 'Inception', 'The Matrix'] },
        { name: 'Adventure', count: 136, color: '#ff9865', top: ['The Return of the King', 'Inception', 'Interstellar'] },
        { name: 'Romance', count: 119, color: '#ff879b', top: ['A Beautiful Mind', 'Before Sunset', 'Beauty and the Beast'] },
        { name: 'Thriller', count: 117, color: '#9ba6ff', top: ['Pulp Fiction', 'The Silence of the Lambs', 'The Departed'] },
        { name: 'Sci-fi', count: 110, color: '#64dfd4', top: ['Interstellar', 'The Matrix', 'Alien'] },
        { name: 'Family', count: 84, color: '#bde870', top: ['The Lion King', 'Coco', 'WALL·E'] },
        { name: 'Animation', count: 79, color: '#e0a4ff', top: ['WALL·E', 'Coco', 'Toy Story'] },
        { name: 'Horror', count: 62, color: '#f05044', top: ['Alien', 'Get Out', '10 Cloverfield Lane'] }
    ],

    bendTime: 24,

    directors: [
        { name: 'Christopher Nolan', count: 10 },
        { name: 'Denis Villeneuve', count: 5 },
        { name: 'Russo brothers', count: 4 },
        { name: 'Richard Linklater', count: 3 },
        { name: 'Taika Waititi', count: 3 }
    ],

    // The 48 favorites, each on exactly one shelf.
    // `lines` follows the House Cinema poster guide: two lines, three if it must.
    // `is` tags feed the "Would I like it?" matcher.
    shelves: [
        {
            id: 'hard-sci-fi-hits', icon: 'dish', color: '#64dfd4', lines: ['HARD', 'SCI-FI HITS'],
            note: 'The science drives the story. Then somebody cries in a spacesuit.',
            films: [
                { title: 'Interstellar', year: 2014, poster: 'gEU2QniE6E77NI6lCU6MxlNBvIx', is: ['heart', 'time'] },
                { title: 'Gravity', year: 2013, poster: 'kZ2nZw8D681aphje8NJi8EfbL1U', is: ['heart', 'room'] },
                { title: 'Arrival', year: 2016, poster: 'x2FJsf1ElAgr63Y3PNPtJrcmpoe', is: ['heart', 'time'] },
                { title: 'The Martian', year: 2015, poster: '5BHuvQ6p9kfc091Z8RiFNhCwL4b', is: ['heart', 'smart', 'cast'] },
                { title: 'Contact', year: 1997, poster: 'bCpMIywuNZeWt3i5UMLEIc0VSwM', is: ['heart'] },
                { title: '2001: A Space Odyssey', year: 1968, poster: 've72VxNqjGM69Uky4WTo2bK6rfq', is: ['heart', 'slow', 'odd'] }
            ]
        },
        {
            id: 'time-travel-trouble', icon: 'hourglass', color: '#a69ffc', lines: ['TIME TRAVEL', 'TROUBLE'],
            note: 'The calendar refuses to cooperate.',
            films: [
                { title: 'Back to the Future', year: 1985, poster: 'vN5B5WgYscRGcQpVhHl6p9DDTP0', is: ['time', 'blend'] },
                { title: 'Palm Springs', year: 2020, poster: 'gnAfqiV7yO3Jq9IntTmwkcaICqc', is: ['time', 'romance', 'blend'] },
                { title: 'Edge of Tomorrow', year: 2014, poster: 'xjw5trHV7Mwo61P0kCTy8paEkgO', is: ['time', 'smart'] },
                { title: 'About Time', year: 2013, poster: 'iR1bVfURbN7r1C46WHFbwCkVve', is: ['time', 'romance'] },
                { title: 'Midnight in Paris', year: 2011, poster: '4wBG5kbfagTQclETblPRRGihk0I', is: ['time', 'romance'] },
                { title: 'Tenet', year: 2020, poster: 'k68nPLbIST6NP96JmTxmZijEvCA', is: ['time', 'smart'] }
            ]
        },
        {
            id: 'high-school-was-weird', icon: 'gradcap', color: '#ffa45d', lines: ['HIGH SCHOOL', 'WAS WEIRD'],
            note: 'Detention, a parade, a ski race and one reunion with a hitman.',
            films: [
                { title: 'The Breakfast Club', year: 1985, poster: 'wM9ErA8UVdcce5P4oefQinN8VVV', is: ['cast', 'room'] },
                { title: 'Ferris Bueller’s Day Off', year: 1986, poster: '9LTQNCvoLsKXP0LtaKAaYVtRaQL', is: ['cast'] },
                { title: 'Better Off Dead', year: 1985, poster: 'pHmbSkpxdB7jXozrovEfacArtW0', is: ['blend'] },
                { title: 'Grosse Pointe Blank', year: 1997, poster: '7lQ0MSNQqBTYpXTTZL82u1n95Z3', is: ['blend', 'romance'] }
            ]
        },
        {
            id: 'go-in-blind', icon: 'eye', color: '#e0a4ff', lines: ['GO IN', 'BLIND'],
            note: 'Don’t look anything up. Don’t ask me either.',
            films: [
                { title: 'Parasite', year: 2019, poster: '7IiTTgloJzvGI1TAYymCfbfl3vT', is: ['blend', 'room', 'cast'] },
                { title: 'Get Out', year: 2017, poster: 'tFXcEccSQMf3lfhfXKSU9iRBpa3', is: ['blend', 'room'] },
                { title: '10 Cloverfield Lane', year: 2016, poster: '84Dhwz93vCin6T1PX6ctSvWEuNE', is: ['room', 'blend'] },
                { title: 'Midsommar', year: 2019, poster: '7LEI8ulZzO5gy9Ww2NVCrKmHeDZ', is: ['slow', 'slasher'] }
            ]
        },
        {
            id: 'space-adventures', icon: 'rocket', color: '#ff9865', lines: ['SPACE', 'ADVENTURES'],
            note: 'Less homework than the hard sci-fi shelf. More sand.',
            films: [
                { title: 'Dune', year: 2021, poster: 'd5NXSklXo0qyIYkgV94XAgMIckC', is: ['smart', 'cast'] },
                { title: 'WALL·E', year: 2008, poster: 'hbhFnRzzg6ZDmm8YAmxBnQpQIPh', is: ['toon', 'heart', 'romance'] },
                { title: 'Star Trek', year: 2009, poster: 'hN2ZtF3Uw6mhIHZiqL0SKzELtKn', is: ['cast', 'smart'] },
                { title: 'Alien', year: 1979, poster: 'vfrQk5IPloGg1v9Rzbh2Eg3VGyM', is: ['slasher', 'room', 'blend'] }
            ]
        },
        {
            id: 'the-computer-has-other-plans', icon: 'computer', color: '#5ccef1', lines: ['THE COMPUTER', 'HAS OTHER', 'PLANS'],
            note: 'It simulates us, traps us, nearly nukes us, then breaks our hearts.',
            films: [
                { title: 'The Matrix', year: 1999, poster: 'qK76PKQLd6zlMn0u83Ej9YQOqPL', is: ['smart', 'blend'] },
                { title: 'Tron', year: 1982, poster: 'zwSFEczP7AzqugAHHIX3zHniT0t', is: ['odd'] },
                { title: 'WarGames', year: 1983, poster: 'zZ1rN4LoPxKNfAp67Xl300WxVeD', is: ['smart'] },
                { title: 'Her', year: 2013, poster: 'eCOtqtfvn7mxGl6nfmq4b1exJRc', is: ['romance', 'heart'] }
            ]
        },
        {
            id: 'mostly-true-stories', icon: 'nose', color: '#ffda62', lines: ['MOSTLY TRUE', 'STORIES'],
            note: 'It happened. Roughly like this. With better lighting.',
            films: [
                { title: 'Oppenheimer', year: 2023, poster: '8Gxv8gSFCU0XGDykEGv7zR1n2ua', is: ['cast', 'smart'] },
                { title: 'Apollo 13', year: 1995, poster: 'tVeKscCm2fY1xDXZk8PgnZ87h9S', is: ['room', 'cast'] },
                { title: 'Catch Me If You Can', year: 2002, poster: 'ctjEj2xM32OvBXCq8zAdK3ZrsAj', is: ['blend'] },
                { title: 'Dunkirk', year: 2017, poster: 'b4Oe15CGLL61Ped0RAS9JpqdmCt', is: ['combat', 'time'] },
                { title: 'The Aviator', year: 2004, poster: 'lx4kWcZc3o9PaNxlQpEJZM17XUI', is: ['cast'] }
            ]
        },
        {
            id: 'against-the-elements', icon: 'mountain', color: '#75ccf0', lines: ['AGAINST THE', 'ELEMENTS'],
            note: 'One person, a lot of water, and in one case a volleyball.',
            films: [
                { title: 'Cast Away', year: 2000, poster: '7lLJgKnAicAcR5UEuo8xhSMj18w', is: ['room'] },
                { title: 'The Secret Life of Walter Mitty', year: 2013, poster: 'tY6ypjKOOtujhxiSwTmvA4OZ5IE', is: ['romance', 'blend'] },
                { title: 'Moana', year: 2016, poster: '9tzN8sPbyod2dsa0lwuvrwBDWra', is: ['toon', 'musical'] }
            ]
        },
        {
            id: 'loud-in-a-good-way', icon: 'megaphone', color: '#ff766f', lines: ['LOUD, IN A', 'GOOD WAY'],
            note: 'Turn it up. There is still a real movie in there.',
            films: [
                { title: 'Top Gun', year: 1986, poster: 'xUuHj3CgmZQ9P2cMaqQs4J0d4Zc', is: ['smart'] },
                { title: 'Minority Report', year: 2002, poster: 'qtgFcnwh9dAFLocsDk2ySDVS8UF', is: ['smart', 'heart'] },
                { title: 'The Hunger Games', year: 2012, poster: 'yXCbOiVDCxO71zI7cuwBRXdftq8', is: ['smart', 'combat'] }
            ]
        },
        {
            id: 'not-technically-a-musical', icon: 'notes', color: '#ff9cb7', lines: ['NOT', 'TECHNICALLY', 'A MUSICAL'],
            note: 'People sing. There’s a perfectly good reason every time.',
            films: [
                { title: 'Once', year: 2007, poster: '7nW363kSYRCkr4VGOMvuSGwtzKs', is: ['romance', 'musical'] },
                { title: 'Yesterday', year: 2019, poster: '9fYka5CQt9nrb6LOtKicysUf9NA', is: ['romance', 'blend'] },
                { title: 'Bohemian Rhapsody', year: 2018, poster: 'lHu1wtNaczFPGFDTrjCSzeLPTKN', is: ['musical', 'cast'] }
            ]
        },
        {
            id: 'robin-williams-believes-in-you', icon: 'apple', color: '#bde870', lines: ['ROBIN WILLIAMS', 'BELIEVES', 'IN YOU'],
            note: 'It’s not your fault. Now stand on the desk.',
            films: [
                { title: 'Good Will Hunting', year: 1997, poster: 'z2FnLKpFi1HPO7BEJxdkv6hpJSU', is: ['cast', 'romance'] },
                { title: 'Dead Poets Society', year: 1989, poster: 'erzbMlcNHOdx24AXOcn2ZKA7R1q', is: ['cast'] }
            ]
        },
        {
            id: 'easy-watching', icon: 'cup', color: '#ffbd53', lines: ['EASY', 'WATCHING'],
            note: 'Already seen them. Putting them on anyway.',
            films: [
                { title: 'Office Space', year: 1999, poster: 'v7fBXxHZ5WQn2PGgpXhTqHgtcJk', is: ['cast'] },
                { title: 'Tommy Boy', year: 1995, poster: 'jeEM8v1OA9u6F5NC2lzXD04Ls1U', is: [] },
                { title: 'Elf', year: 2003, poster: 'oOleziEempUPu96jkGs0Pj6tKxj', is: ['blend'] },
                { title: 'A Christmas Story', year: 1983, poster: '34nSHYqmb7222tiqiuKqKJmZiQa', is: ['cast'] }
            ]
        }
    ],

    // From the profile's "perfect match" and "potential misses" lists, shuffled
    // together so the page doesn't give the answer away.
    traits: [
        { id: 'time', label: 'Messes with time', good: true },
        { id: 'slow', label: 'Slow-burn art film', good: false },
        { id: 'heart', label: 'Big sci-fi idea, beating heart', good: true },
        { id: 'cast', label: 'Great ensemble', good: true },
        { id: 'slasher', label: 'Slasher', good: false },
        { id: 'blend', label: 'Two genres at once', good: true },
        { id: 'musical', label: 'It’s a musical', good: false },
        { id: 'romance', label: 'Romance with substance', good: true },
        { id: 'room', label: 'One place, one big problem', good: true },
        { id: 'combat', label: 'Wall-to-wall combat', good: false },
        { id: 'smart', label: 'Blockbuster with a brain', good: true },
        { id: 'odd', label: 'Experimental', good: false },
        { id: 'toon', label: 'Cartoon that gets the adults', good: true }
    ]
};
