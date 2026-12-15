---
title: "Mapping 44 Years of a Personal Image Archive"
date: "2026-12-12T14:45:00"
slug: "mapping-a-personal-image-archive"
categories: ["Folklore", "Dispatches"]
tags: ["folklore", "clip", "umap", "visualization", "archive", "computer-vision", "design", "wolfram-language", "mathematica"]
isFolklore: true
featuredImage: "/images/clip-atlas-map.png"
excerpt: "Mapping 24,538 images from a personal visual archive collected since 1982—from its hand-built folder graph in Wolfram Language to CLIP and UMAP embeddings in semantic space."
---

[![Pictures Gallery Browser with OKLab Perceptual Sidebar](/images/pictures-browser-gallery.jpg)](/images/pictures-browser-gallery.jpg)

Long before Pinterest existed, I started keeping a personal archive of images — scans, tear sheets, posters, book covers, diagrams, illusions, snapshots, and oddities I've been accumulating since 1982. Over four decades, it has grown to roughly 30,000 files, organized by hand into a sprawling hierarchy of folders. Some of the sources include photographic film I have scanned, computer generated images from my original Macintosh and scads of things I find visually interesting, funny, or just worth keeping.

Over that same timeline, I have reorganized, renamed, tagged, refiled, folded, spindled, mutilated, and otherwise curated the archive countless times, trying to impose order on an ever-expanding collection.

Luckily there are folks out there maintaining tools for reading ancient formats (PICT resources from Apple, for example!). Thanks to all y'all for that.

Growing weary of the various media organization programs^[I'm looking at you, Bridge. RIP [iView Media Pro](https://en.wikipedia.org/wiki/Phase_One_Media_Pro).] I vibe-coded [a web interface](https://github.com/ritmps/pictures-tools) to view the archive the way I actually think about it—by visual and semantic relationships rather than rigid folder hierarchies.^[The first thing I've truly vibe-coded. I have thoughts on this I'm happy to ramble on about for hours.]

Turns out, there are a bunch of nice tools out there for visualizing and exploring large image collections in semantic space. CLIP and UMAP have become a go-to combination for this kind of work, letting me map tens of thousands of images into a coherent 2D layout that reveals patterns and relationships.

I have a Mathematica-based system as well, which I use for computational network analysis and visualization of the archive. But for just pure viewing and brainstorming, I use Safari on a server running on my local machine—the whole toolkit is up on GitHub as [`ritmps/pictures-tools`](https://github.com/ritmps/pictures-tools).

### The Folder Graph

Here's a view of the directory structure as it exists today — rendered using Wolfram Language's graph and community-layout tools. Each node represents a folder in the archive, grouped into communities with bundled edges tracing how the hierarchy branches and connects.

[![Folder community graph of the picture library rendered in Wolfram Language](/images/picture-library-graph.png)](/images/picture-library-graph.png)

That's just:

```wolfram
net = Get["~/.cache/pictures-index/atlas/folder_centroids_graph.wl"];
CommunityGraphPlot[net["GraphSpring"],FindGraphCommunities[net["Graph"]]]
```

for you Wolfram Language folks out there. On my machine, the graph is interactive for structure exploration.

### The CLIP Taxonomy Map

Next, I embedded images from the archive with CLIP and projected them into 2D using UMAP with cosine distance—throwing away the folder tree entirely and letting the model arrange everything purely by visual and semantic similarity.

In this view, every dot is a single image, positioned by its CLIP embedding and colored by my own top-level folder categories—**Graphic Design** (7,477), **World** (5,837), **SciTech** (4,598), **Media** (2,046), **Art** (2,014), **Comics** (1,854), **Animation** (460), **Taxa** (134), and **Funny** (118). Click the image to inspect the full-resolution map.

[![Pictures CLIP Atlas — 24,538 images (UMAP cosine)](/images/clip-atlas-map.png)](/images/clip-atlas-map.png)

What surprised me most is how cleanly CLIP's unsupervised visual-semantic space agrees with four decades of idiosyncratic human filing:

- **Upper left (Graphic Design):** A dense continent of print and packaging—Polish and Soviet posters, book covers, magazine and journal covers, CD/record sleeves, logos, advertising, tear sheets, and illustration.
- **Upper right (SciTech):** Vision science and data — eyes, optical illusions, brains, old slides, FX, graphs and infoviz, and cartography.
- **Middle right (Comics & Art):** Comic panels and strips carving out their own peninsula, with draped figure studies tucked just below.
- **Lower half (World & Media):** The photographed world—people, musicians, places, things, Portsmouth, Saratoga & Skidmore, and family photos — with *Computation* sitting right on the border between the abstract graphic world above and the real-world photography below.

### The Micro-Thumbnail Galaxy

Replacing every colored dot with a micro-thumbnail at the exact same UMAP coordinates turns the taxonomy map into a galaxy of images. Even zoomed all the way out, the macro-level visual statistics jump out: a bright white archipelago of diagrams, maps, and comic pages in the upper right; saturated poster and album-cover color on the upper left; monochrome tear sheets and black-and-white photography along the lower left; and warm, earthy real-world photography across the bottom right.

Click the image below to open a zoomable 6,000 × 6,000 version (7.6 MB) and wander around the neighborhoods. There may be a few NSFW images in there, but at 64x64 pixels, they just become an abstract puzzle. 

[![Pictures CLIP Galaxy — 24,538 micro-thumbnails (UMAP cosine)](/images/clip-atlas-galaxy.jpg)](/images/clip-atlas-galaxy-hires.jpg)

## Observations

<ol>
  <li>I am a hoarder of images. The reality TV show of this sort of hoarding would be pretty boring. I'm OK with that and would probably watch it.</li>
  <li>The current tools for dealing with such a hoarde are insufficient for my way of organizing and exploring.</li>
  <li value="5">There is no '3'. AI seems to love to make lists of three things. I am subverting that expectation deliberately. Comedy, on the other hand, like this list, thrives on threes.</li>
</ol>
