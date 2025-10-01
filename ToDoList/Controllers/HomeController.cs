using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using ToDoList.Models;

namespace ToDoList.Controllers
{
    // Main controller handling user interactions for the ToDoList application
    public class HomeController : Controller
    {
        // Database context for accessing the Item table
        private Entities dbContext = new Entities();
        
        // Default landing page
        public ActionResult Index()
        {
            return View();
        }

        public ActionResult About()
        {
            ViewBag.Message = "Your application description page.";

            return View();
        }

        public ActionResult Contact()
        {
            ViewBag.Message = "Your contact page.";

            return View();
        }

        // Adds a new item to the database via AJAX POST request
        [HttpPost]
        public JsonResult PostNewItem(Item model) //The ViewModel is currently unnecessary – consider introducing it as the project scales
        {
            //Model validation could be implemented here, provided the model includes validation attributes

            dbContext.Items.Add(model); // Add new item to the context
            dbContext.SaveChanges(); // Persist changes to the database

            // Return success response with the newly added item
            return Json(new
            {
                success = true,
                item = model
            }, JsonRequestBehavior.AllowGet);
        }

        // Retrieves all items from the database via AJAX GET request
        [HttpGet]
        public JsonResult GetAllItems()
        {
            var allItems = dbContext.Items.ToList(); // Fetch all items from the database

            // Return success response with the full list of items
            return Json(new
            {
                success = true,
                items = allItems
            }, JsonRequestBehavior.AllowGet);
        }

        // Marks an item as done based on its ID via AJAX POST request
        [HttpPost]
        public JsonResult MarkItemAsDone(int id)
        {
            var item = dbContext.Items.FirstOrDefault(i => i.Id == id); // Find item by ID
            if (item == null)
            {
                // Item not found — return error response
                return Json(new
                {
                    success = false,
                    message = "Item not found"
                }, JsonRequestBehavior.AllowGet);
            }
            item.IsDone = true; // Mark the item as done
            dbContext.SaveChanges(); // Persist changes to the database

            // Return success response with the updated item
            return Json(new
            {
                success = true,
                item = item
            }, JsonRequestBehavior.AllowGet);
        }

        // Deletes an item based on its ID via AJAX POST request
        [HttpPost]
        public JsonResult DeleteItem(int id)
        {
            var item = dbContext.Items.FirstOrDefault(i => i.Id == id); // Find item by ID
            if (item == null)
            {
                // Item not found — return error response
                return Json(new
                {
                    success = false,
                    message = "Item not found"
                }, JsonRequestBehavior.AllowGet);
            }
            dbContext.Items.Remove(item); // Remove the item from the context
            dbContext.SaveChanges(); // Persist deletion

            // Return success response
            return Json(new
            {
                success = true,
                isDone = item.IsDone
            }, JsonRequestBehavior.AllowGet);
        }

        // Updates the name (description) of a specific item
        [HttpPost]
        public JsonResult EditItem(int id, string newName)
        {
            var item = dbContext.Items.FirstOrDefault(i => i.Id == id); // Find item by ID
            if (item == null)
            {
                // Item not found — return error response
                return Json(new
                {
                    success = false,
                    message = "Item not found"
                }, JsonRequestBehavior.AllowGet);
            }
            item.Name = newName; // Update the item's name
            dbContext.SaveChanges(); // Persist changes to the database

            // Return success response
            return Json(new
            {
                success = true,
            }, JsonRequestBehavior.AllowGet);
        }
    }
}