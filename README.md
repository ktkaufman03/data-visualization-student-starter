# Cottontail Counting

View it on my [GitHub Pages](https://ktkaufman03.github.io/data-visualization-student-starter) site.

## What is it?

This repository contains my interactive data visualization surrounding citizen-science data about two species of cottontail rabbit: the Eastern cottontail (_Sylvilagus floridanus_) and the New England cottontail (_Sylvilagus transitionalis_). Specifically, this project (which I did as part of the CS 573 course at WPI) is meant to give the user an idea of how the populations of the two species are distributed throughout the New England region. The data used in this visualization comes from iNaturalist, and license restrictions were respected, which means it doesn't capture the full extent of what's been documented. It does capture _most_ of what's been documented, though.

There are three main ways of viewing the data:

1. An interactive map with pan and zoom, indicating species with a point's color and providing extra markers for certain features (currently, there are two: "juvenile" (baby) and "has a photo"). This is the default mode.
2. A bar chart, with one bar per species, further broken down into groups for each state.
3. An infinite-scrolling gallery of pictures

All of the visualization modes have an expandable/collapsible trend view, which allows the user to quickly brush a specific time period and see a corresponding change in whichever visualization they're looking at. There is a separate set of more granular filters that can also be applied to the data.

## Why?

I'll admit this is a bit of a strange project. I just did it because I like bunnies and I'm also interested in biodiversity and how ecosystems change over time. I have a personal connection to the subject, as well, because wild rabbits were a rarity when I was growing up. Sometime around 2015, however, there was an inflection point, and suddenly we started to see more and more bunnies every summer. My family named the first one that showed up in our backyard, and we became pretty attached to all of them. Bunnies have been an important part of my life for pretty much as long as I can remember, so they were a natural topic to choose for this project.

## Project History

If we ignore the massive gap between weeks 3 and 4 (which were a direct result of several problems in my personal and work life), then this project developed pretty quickly.

The first few weeks were pretty minimal: I [started off](https://ktkaufman03.github.io/data-visualization-student-starter/?example=1) with the D3 equivalent of "hello world", then got [data loading](https://ktkaufman03.github.io/data-visualization-student-starter/?example=2) to work, and then came up with what might be the [world's worst visualization](https://ktkaufman03.github.io/data-visualization-student-starter/?example=3) of this particular data:

![Really really really lopsided pie chart](./docs/images/image.png)

Look at all that yellow!

Then, once I returned from my forced "hiatus", I decided to try something different: using AI to write the code. To be honest, I was not expecting much. But my [week 4 visualization](https://ktkaufman03.github.io/data-visualization-student-starter/?example=4) was already looking a lot better:

![A bar chart showing species populations by state](./docs/images/image-1.png)

[Week 5](https://ktkaufman03.github.io/data-visualization-student-starter/?example=5) made the legend entries clickable and made some minor stylistic tweaks.

[Week 6](https://ktkaufman03.github.io/data-visualization-student-starter/?example=6) was where the fun really began. Now there was a map!

![map of new england with clusters of points resembling bunny observations](./docs/images/image-2.png)

It was somewhat sluggish, though, and once you got down to individual points, there wasn't much information to work with. Hovering over a point would give you a browser-native tooltip that I literally can't screenshot. Just believe me when I say it was not interesting.

[Week 7](https://ktkaufman03.github.io/data-visualization-student-starter/?example=7) was a detour, where I explored a completely unrelated type of visualization (signed distance fields) for a completely unrelated assignment.

[Week 8](https://ktkaufman03.github.io/data-visualization-student-starter/?example=8) significantly improved the tooltip situation. I wanted the "bunny map" to be _fun_ to use, so I added a more interesting tooltip that shows the linked iNaturalist observation's primary photo, if one is available that meets this project's licensing requirements.

![hovered over a NE cottontail; a picture of it is shown, along with an observation date](./docs/images/image-3.png)

I wasn't done yet, and for [Week 10](https://ktkaufman03.github.io/data-visualization-student-starter/?example=10) (that's not a typo - Week 9 was skipped) I added the ability to filter the data shown on the map by clicking legend entries. I'm partial to the combination of "has a photo" and "juvenile".

![tooltip with larger map context; the "has a photo" and "juvenile" legend entries are now highlighted in gray, since they've become clickable filters](./docs/images/image-4.png)

I also made the images clickable, so you can get a full-resolution view of whatever cute bunnies you want.

[Week 11](https://ktkaufman03.github.io/data-visualization-student-starter/?example=11) consisted of bug fixes and some slight layout tweaks.

[Week 12](https://ktkaufman03.github.io/data-visualization-student-starter/?example=12) consisted of even more bug fixes and the addition of a whole new trend analysis view that sits alongside the visualization you choose.

![Full page view, now showing trend analysis](./docs/images/image-5.png)

As you zoom into and move around the map, the trend view updates, which allows you to get region-specific insights.

![Zoomed-in map with a spike in local NE Cottontail observations shown in the analysis view](./docs/images/image-6.png)

(There are not actually bunnies living in the water; iNaturalist obscures the coordinates as a matter of policy because the New England cottontail is a vulnerable species.)

There was also an addition to the top of the page: an explanation of what is being shown, and how it should be interpreted (sort of like what I'm doing here).

![showing the new page header](./docs/images/image-7.png)

Finally, in [week 13](https://ktkaufman03.github.io/data-visualization-student-starter/?example=13) (which is now auto-selected when you first visit the site), I added two major features:
- A "surprise me" button that takes you to a random bunny on the map (only living ones with photos)
- An infinite-scrollable gallery view to complement the map and bar chart views

I also made some final layout tweaks.

![The bunny gallery, with trends on the side](./docs/images/image-8.png)

Overall, this was a really fun project. It definitely changed my view on AI-assisted development. It has truly never been easier to iterate on ideas... just as long as you're able to notice when things have gone wrong.