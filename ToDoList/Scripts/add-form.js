// Show input field and button to submit when the add button is clicked
$('#add-form').on('submit', function (e) {
    e.preventDefault();

    // Prepare data to send to the server
    const dane = {
        Name: $('.input-field').val(),
        IsDone: false
    };

    // Send AJAX request to add a new item
    $.ajax({
        type: 'POST',
        url: '/Home/PostNewItem',
        contentType: 'application/json',
        data: JSON.stringify(dane),
        success: function (response) {
            // Append the new item to the list
            $('#todo-list').append(renderOneToDoItem(response.item));

            let notDoneItemCountText = $('.custom-subheading').text().match(/\d+/);

            if (notDoneItemCountText) {
                let notDoneItemCount = parseInt(notDoneItemCountText[0], 10);
                notDoneItemCount++;
                $('.custom-subheading').text('Masz ' +
                    notDoneItemCount +
                    ((notDoneItemCount > 4 || (notDoneItemCount == 0)) ? ' zadań' : (notDoneItemCount == 1 ? ' zadanie' : ' zadania')) +
                    ' do zrobienia!');
            }

            // Hide input field along with the submit button
            $(".input-field").hide();
            $(".submit-button").hide();

            $('.add-button').show();
        },
        error: function () {
            console.log('Error during sending.');
        }
    });
});

// Activate the button to submit only when there is text in the input field
$('.input-field').on('input', function () {
    const value = $(this).val().trim();
    $('.submit-button').prop('disabled', value === '');
});