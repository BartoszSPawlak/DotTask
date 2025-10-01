// Function to update the count of not done items in the subheading
function updateNotDoneItemCountInSubHeading() {
    let notDoneItemCountText = $('.custom-subheading').text().match(/\d+/);

    if (notDoneItemCountText) {
        let notDoneItemCount = parseInt(notDoneItemCountText[0], 10);
        notDoneItemCount--;
        $('.custom-subheading').text('Masz ' +
            notDoneItemCount +
            ((notDoneItemCount > 4 || (notDoneItemCount == 0)) ? ' zadań' : (notDoneItemCount == 1 ? ' zadanie' : ' zadania')) +
            ' do zrobienia!');
    }
}

// Renders a single to-do item as a <li> element with buttons for edit, mark as done, and delete
function renderOneToDoItem(item) {
    return $('<li>', { class: 'todo-item item-' + item.Id }).append(
        // Display the task name, with a class indicating completion status
        $('<span>', {
            class: 'content-item-' + item.Id + ' ' + (item.IsDone ? 'doneTodoItem' : '')
        }).text(item.Name),

        // Edit button, hidden if the item is marked as done
        $('<button>', {
            class: 'edit-button-' + item.Id + ' ' + (item.IsDone ? 'hide-button' : ''),
            text: 'Edytuj'
        }).on('click', function () {
            const newName = prompt('Wpisz nową nazwę zadania:', item.Name);
            if (newName && newName.trim() !== '') {
                // Send AJAX request to update the item
                $.ajax({
                    type: 'POST',
                    url: '/Home/EditItem',
                    contentType: 'application/json',
                    data: JSON.stringify({ id: item.Id, newName: newName }),
                    success: function () {
                        console.log('Item updated');
                        // Update the displayed name
                        $('.content-item-' + item.Id).text(newName);
                        item.Name = newName;      
                    },
                    error: function (response) {
                        console.log('Error updating item: ' + response.message);
                    }
                });
            }
            else {
                alert('Nazwa nie może być pusta.');
            }
        }),
        // Mark as done button, hidden if the item is already done
        $('<button>', {
            class: 'done-button-' + item.Id + ' ' + (item.IsDone ? 'hide-button' : ''),
            text: 'Zrobione'
        }).on('click', function () {
            // Send AJAX request to mark the item as done
            $.ajax({
                type: 'POST',
                url: '/Home/MarkItemAsDone',
                contentType: 'application/json',
                data: JSON.stringify({ id: item.Id }),
                success: function () {
                    console.log('Item marked as done');
                    // Update the UI to reflect the done status
                    $('.content-item-' + item.Id)
                        .addClass('doneTodoItem');
                    $('.done-button-' + item.Id).hide();
                    $('.edit-button-' + item.Id).hide();
                     updateNotDoneItemCountInSubHeading(); 
                },
                error: function (response) {
                    console.log('Error deleting item: ' + response.message);
                }
            });
        }),
        // Delete button
        $('<button>', {
            class: 'delete-button-' + item.Id,
            text: 'Usuń'
        }).on('click', function () {
            // Send AJAX request to delete the item
            $.ajax({
                data: JSON.stringify({ id: item.Id }),
                type: 'POST',
                url: '/Home/DeleteItem',
                contentType: 'application/json',
                success: function (response) {
                    console.log('Item deleted');
                    // Remove the item from the DOM
                    $('.item-' + item.Id).remove();

                    if (response.isDone == 0)
                        updateNotDoneItemCountInSubHeading();
                },
                error: function (response) {
                    console.log('Error deleting item: ' + response.message);
                }
            })

        })
    );
}

// Document ready function to initialize the to-do list
$(document).ready(function () {
    // Load existing to-do items from the server
    $.ajax({
        type: 'GET', url: '/Home/GetAllItems',
        success: function (response) {
            // Count items that are not done
            let notDoneItemCount = 0;
            $.each(response.items, function (i, item) {
                if (item.IsDone==0) {
                    notDoneItemCount++;
                }
            });

            // If there are no items to do, update the heading and return
            if (notDoneItemCount == 0) {
                $('.custom-subheading').text('Masz 0 zadań do zrobienia!');
            }

            // Set the list
            $.each(response.items, function (i, item) {
               
                // Append each item to the list
                $('#todo-list').append(renderOneToDoItem(item));
                $('.custom-subheading').text('Masz ' +
                    notDoneItemCount +
                    ((notDoneItemCount > 4 || (notDoneItemCount == 0)) ? ' zadań' : (notDoneItemCount == 1 ? ' zadanie' : ' zadania')) +
                    ' do zrobienia!');
            });
        }
    });

    // Initialize Select2 for the sort dropdown
    $('#sortDropdown').select2({
        width: '100%',
        placeholder: "Sortuj",
        minimumResultsForSearch: Infinity,
        language: "pl"
    });

    // Handle sorting when the dropdown value changes
    $('#sortDropdown').on('change', function () {
        const direction = $(this).val();
        const $list = $('#todo-list');
        const $items = $list.children('li').get();

        // Sort items based on the selected direction
        $items.sort(function (a, b) {
            const textA = $(a).text().toLowerCase();
            const textB = $(b).text().toLowerCase();
            return direction === 'asc'
                ? textA.localeCompare(textB)
                : textB.localeCompare(textA);
        });

        // Re-append sorted items to the list
        $.each($items, function (_, item) {
            $list.append(item);
        });
    });
});
