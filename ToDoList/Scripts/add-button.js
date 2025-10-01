// Show input field and button to submit (adding-button) when add button is clicked
$(".add-button").on('click', function () {
    $(this).hide();
    $(".input-field").show();
    $(".submit-button").show();
});