const { Query } = require("mongoose");
const Listing = require("../models/listing");
const fetch = require("node-fetch");
const maptilerKey = process.env.MAPTILER_KEY;


module.exports.index = async (req, res) => {
    let { search } = req.query;
    let allListings;
    if (search) {
        allListings = await Listing.find({
            $or: [
                { title: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } },
                { country: { $regex: search, $options: "i" } },
            ]
        });
    } else {
        allListings = await Listing.find({})
    }
    // const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",

            },
        })
        .populate("owner")

    if (!listing) {
        req.flash("error", "Listing you requested for dose not exit");
        return res.redirect("/listings")
    }
    console.log(listing);
    res.render("listings/show.ejs", { listing });
};
module.exports.createListing = async (req, res, next) => {
    try {
        const location = req.body.listing.location; // eg: "New Delhi"

        const geoURL = `https://api.maptiler.com/geocoding/${encodeURIComponent(
            location
        )}.json?key=${process.env.MAPTILER_KEY}`;

        const response = await fetch(geoURL);
        const data = await response.json();

        if (!data.features || data.features.length === 0) {
            req.flash("error", "Location not found");
            return res.redirect("/listings/new");
        }


        let url = req.file.path;
        let filename = req.file.filename;
        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id
        newListing.image = { url, filename };
        newListing.geometry = {
            type: "Point",
            coordinates: data.features[0].geometry.coordinates,

        }

        await newListing.save();

        req.flash("success", "New listings created");
        res.redirect("/listings");
    } catch (err) {
        next(err);
    }
};
module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        throw new ExpressError(404, "listing not found")
    }
    return res.render("listings/edit.ejs", { listing });
};
module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }
    req.flash("success", " listings updated");
    res.redirect(`/listings/${id}`);
};
module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    const deleteListing = await Listing.findByIdAndDelete(id);
    console.log(deleteListing);
    req.flash("success", "listings deleted");
    res.redirect("/listing");
}
