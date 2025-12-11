using System.Windows;

namespace ATMSimulator.WPF
{
    /// <summary>
    /// Interaction logic for App.xaml
    /// </summary>
    public partial class App : Application
    {
        protected override void OnStartup(StartupEventArgs e)
        {
            base.OnStartup(e);
            
            // Start with the login window
            var loginWindow = new LoginWindow();
            loginWindow.Show();
        }
    }
}