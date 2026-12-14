# Cottontail Counting

## What is it?

This repository is where I'm developing an interactive data visualization surrounding citizen-science data about two species of cottontail rabbit: the Eastern cottontail (_Sylvilagus floridanus_) and the New England cottontail (_Sylvilagus transitionalis_). Specifically, this project (which I'm doing as part of the CS 573 course at WPI) is meant to give the user an idea of how the populations of the two species are distributed throughout the New England region. The data used in this visualization comes from iNaturalist, and license restrictions were respected, which means it doesn't capture the full extent of what's been documented. It does capture _most_ of what's been documented, though.

There are two main ways of viewing the data:

1. An interactive map with pan and zoom, indicating species with a point's color and providing extra markers for certain features (currently, there are two: "juvenile" (baby) and "has a photo"). This is the default mode.
2. A bar chart, with one bar per species, further broken down into groups for each state.

Both visualization modes have an expandable/collapsible trend view, which allows the user to quickly brush a specific time period and see a corresponding change in whichever visualization they're looking at. There is a separate set of more granular filters that can also be applied to the data.

## Why?

I'll admit this is a bit of a strange project. I just did it because I like bunnies and I'm also interested in biodiversity and how ecosystems change over time. I have a personal connection to the subject, as well, because wild rabbits were a rarity when I was growing up. Sometime around 2015, however, there was an inflection point, and suddenly we started to see more and more bunnies every summer. My family named the first one that showed up in our backyard, and we became pretty attached to all of them. Bunnies have been an important part of my life for pretty much as long as I can remember, so they were a natural topic to choose for this project.

## Project History

If we ignore the massive gap between weeks 3 and 4 (which were a direct result of several problems in my personal and work life), then this project developed pretty quickly.

The first few weeks were pretty minimal: I started off with the D3 equivalent of "hello world", then got data loading to work, and then came up with what might be the world's worst visualization of this particular data:

![Really really really lopsided pie chart](./docs/images/image.png)

Look at all that yellow!

Then, once I returned from my forced "hiatus", I decided to try something different: using AI to write the code. To be honest, I was not expecting much. But my week 4 visualization was already looking a lot better:

![A bar chart showing species populations by state](./docs/images/image-1.png)

Week 5 made the legend entries clickable and made some minor stylistic tweaks.

Week 6 was where the fun really began. Now there was a map!

![map of new england with clusters of points resembling bunny observations](./docs/images/image-2.png)

It was somewhat sluggish, though, and once you got down to individual points, there wasn't much information to work with. Hovering over a point would give you a browser-native tooltip that I literally can't screenshot. Just believe me when I say it was not interesting.

Week 7 was a detour, where I explored a completely unrelated type of visualization for a completely unrelated assignment.

Week 8 significantly improved the tooltip situation. I wanted the "bunny map" to be _fun_ to use, so I added a more interesting tooltip that shows the linked iNaturalist observation's primary photo, if one is available that meets this project's licensing requirements.

![hovered over a NE cottontail; a picture of it is shown, along with an observation date](./docs/images/image-3.png)

I wasn't done yet, and for Week 10 I added the ability to filter the data shown on the map by clicking legend entries. I'm partial to the combination of "has a photo" and "juvenile".

![tooltip with larger map context; the "has a photo" and "juvenile" legend entries are now highlighted in gray, since they've become clickable filters](./docs/images/image-4.png)

I also made the images clickable, so you can get a full-resolution view of whatever cute bunnies you want.

Week 11 consisted of bug fixes and some slight layout tweaks.

Now, as of this writing, Week 12 is the latest (and possibly greatest) form of the project. Bugs have been squashed and there's a whole new trend analysis view that sits alongside the visualization you choose (either the map or bar view).

![Full page view, now showing trend analysis](./docs/images/image-5.png)

As you zoom into and move around the map, the trend view updates, which allows you to get region-specific insights.

![Zoomed-in map with a spike in local NE Cottontail observations shown in the analysis view](./docs/images/image-6.png)

(There are not actually bunnies living in the water; iNaturalist obscures the coordinates as a matter of policy because the New England cottontail is a vulnerable species.)

Another noteworthy change was made to the top section of the page: there's now an explanation of what is being shown, and how it should be interpreted (sort of like what I'm doing here).

![showing the new page header](./docs/images/image-7.png)

At this point, with a few days left, I'm focused on polish rather than adding new features. This has been a very interesting experience that challenged a lot of my assumptions about AI-assisted coding. I am quite happy with how it's turned out!