using System.Text;

public class DbHandler
{
    private static readonly HttpClient client = new HttpClient();

    public static async Task StoreChat(string JsonData)
    {
        try
        {
            string url = "http://localhost:4000/chats"; // Replace with your API endpoint


            // Create StringContent with the JSON string
            var content = new StringContent(JsonData, Encoding.UTF8, "application/json");
            HttpResponseMessage response = await client.PostAsync(url, content);
            response.EnsureSuccessStatusCode(); // Throws an exception if the status code is not 2xx


        }
        catch (HttpRequestException e)
        {
            Console.WriteLine($"Request error: {e.Message}");
        }
    }


}