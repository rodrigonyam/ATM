using System.Windows;
using ATMSimulator.Services;

namespace ATMSimulator.WPF
{
    public partial class LoginWindow : Window
    {
        private readonly ATMService _atmService;
        private int _loginAttempts = 0;
        private const int MaxLoginAttempts = 3;

        public LoginWindow()
        {
            InitializeComponent();
            _atmService = new ATMService();
        }

        private void LoginButton_Click(object sender, RoutedEventArgs e)
        {
            var customerId = CustomerIdTextBox.Text.Trim();
            var pin = PinPasswordBox.Password;

            if (string.IsNullOrEmpty(customerId) || string.IsNullOrEmpty(pin))
            {
                StatusMessage.Text = "Please enter both Customer ID and PIN";
                return;
            }

            if (_atmService.Login(customerId, pin))
            {
                // Login successful - open account selection window
                var accountSelectionWindow = new AccountSelectionWindow(_atmService);
                accountSelectionWindow.Show();
                this.Close();
            }
            else
            {
                _loginAttempts++;
                var remainingAttempts = MaxLoginAttempts - _loginAttempts;
                
                if (remainingAttempts > 0)
                {
                    StatusMessage.Text = $"Invalid credentials! {remainingAttempts} attempt(s) remaining.";
                }
                else
                {
                    StatusMessage.Text = "Account locked due to too many failed attempts.";
                    LoginButton.IsEnabled = false;
                }
                
                // Clear password field
                PinPasswordBox.Clear();
            }
        }

        private void CustomerIdTextBox_KeyDown(object sender, System.Windows.Input.KeyEventArgs e)
        {
            if (e.Key == System.Windows.Input.Key.Enter)
            {
                PinPasswordBox.Focus();
            }
        }

        private void PinPasswordBox_KeyDown(object sender, System.Windows.Input.KeyEventArgs e)
        {
            if (e.Key == System.Windows.Input.Key.Enter)
            {
                LoginButton_Click(sender, e);
            }
        }
    }
}