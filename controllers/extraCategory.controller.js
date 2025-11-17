const Category = require("../models/category.model");
const SubCategory = require("../models/subCategory.model");
const ExtraCategory = require("../models/extraCategory.model");
const Product = require("../models/product.model");

// Render form to add extra category
exports.extraCategoryForm = async (req, res) => {
    try {
        const categories = await Category.find();
        const subCategories = await SubCategory.find();
        res.render("extraCategory/addExtraCategory", { categories, subCategories });
    } catch (err) {
        console.error("Load Extra Category Form Error:", err);
        res.status(500).send("Server Error");
    }
};

// Add a new extra category
exports.addExtraCategory = async (req, res) => {
    try {
        const { extraCategoryName, subCategoryName, categoryName } = req.body;

        const extraCatExist = await ExtraCategory.findOne({
            extraCategoryName,
            subCategoryName,
            categoryName
        });

        if (extraCatExist) {
            req.flash('error', 'Extra category already exists for this subcategory');
            return res.redirect("/extraCategory/add-extraCategory");
        }

        await ExtraCategory.create(req.body);
        req.flash('success', 'Extra Category added successfully');
        res.redirect("view-extraCategory");
    } catch (err) {
        console.error("Add Extra Category Error:", err);
        res.status(500).send("Server Error");
    }
};

// View all extra categories
exports.viewExtraCategory = async (req, res) => {
    try {
        const extraCategories = await ExtraCategory.find()
            .populate({
                path: "subCategoryName",
                populate: { path: "categoryName" }
            });

        res.render("extraCategory/viewExtraCategory", {
            extraCategories,
            user: req.session.user // pass logged-in user
        });
    } catch (err) {
        console.error("View Extra Category Error:", err);
        res.status(500).send("Server Error");
    }
};

// Render edit extra category form
exports.editExtraCategoryForm = async (req, res) => {
    try {
        const categories = await Category.find();
        const subCategories = await SubCategory.find();
        const extraCategories = await ExtraCategory.findById(req.params.id)
            .populate({ path: "subCategoryName", populate: { path: "categoryName" } });

        res.render("extraCategory/editExtraCategory", { extraCategories, subCategories, categories });
    } catch (err) {
        console.error("Edit Extra Category Form Error:", err);
        res.status(500).send("Server Error");
    }
};

// Update an existing extra category
exports.editExtraCategory = async (req, res) => {
    try {
        await ExtraCategory.findByIdAndUpdate(req.params.id, req.body);
        res.redirect("/extraCategory/view-extraCategory");  // <-- fixed
    } catch (err) {
        console.error("Edit Extra Category Error:", err);
        res.status(500).send("Server Error");
    }
};


// Delete an extra category
exports.deleteExtraCategory = async (req, res) => {
    try {
        const extraRecord = await ExtraCategory.findById(req.params.id);

        if (!extraRecord) {
            req.flash('error', 'Extra category not found');
            return res.redirect("view-extraCategory");
        }

        await ExtraCategory.findByIdAndDelete(req.params.id);
        await Product.deleteMany({ extraCategoryName: extraRecord._id });

        req.flash('success', 'Extra category deleted successfully');
        res.redirect("view-extraCategory");
    } catch (err) {
        console.error("Delete Extra Category Error:", err);
        res.status(500).send("Server Error");
    }
};
