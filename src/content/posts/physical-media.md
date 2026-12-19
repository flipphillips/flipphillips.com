---
title: "Physical Media"
date: "2026-12-17T14:26:49"
slug: "physical-media"
categories: ["Folklore"]
tags: ["records", "vinyl", "media", "physical media"]
isFolklore: true
draft: true
featuredImage: "/images/media-cds.jpg"
excerpt: "Not everything has been digitized."
---

<!-- Intro -->
I've spent some _Productive Procrastination™_ time digitizing some media from my personal collection. I've been refining my pipeline for ripping CDs and especially LPs. 

First thing I did, though, was to write a little code to scrape my Discogs collection (thanks discogs, for having a public API!) and look at —

1. how many vinyl LPs do _not_ have a digital release, and
2. how many CDs don't exist on streaming services.

It turns out that, for my moderately sized collection, there are a _lot_ of both. Notably a **few hundred** LPs that I own have never been released digitally, and about *350* CDs that don't exist on any streaming service. 

So many.

[![Albums ripped from physical CDs in the local music library](/images/media-cds.jpg)](/images/media-cds.jpg)

<!-- CDs section -->

[![Hi-Res needle-drops digitized from physical vinyl LPs](/images/media-lps.jpg)](/images/media-lps.jpg)

<!-- LPs section -->
So, I commenced to ripping things. 

For CDs, the pipeline is pretty simple —

1. Grab the metadata from Discogs.
2. Use some rules I have for normalizing the metadata (e.g., "The Beatles" vs. "Beatles, The").
3. Rip the CD to lossless format (ALACC for now) using [cdparanoia](https://github.com/xiph/cdparanoia).
4. Tag the files with the normalized metadata.
5. Store the files on my NAS for use with [moOode](https://moodeaudio.org/) and other music players.