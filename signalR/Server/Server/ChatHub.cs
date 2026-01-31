using Microsoft.AspNetCore.SignalR;

namespace Server.Server;

public class ChatHub : Hub, IChatHub
{

    public static Dictionary<string, string> Connections = new Dictionary<string, string>();


    public override async Task OnConnectedAsync()
    {

        var connectionId = Context.ConnectionId;

        var userId = Context.GetHttpContext()?.Request.Query["userId"];

        if (!String.IsNullOrEmpty(userId))
        {
            Connections[userId] = connectionId;
        }
        await base.OnConnectedAsync();
    }
    public async Task SendMessage(string message, string senderId, string receiverId)
    {
        Console.WriteLine("on Server " + message + " " + receiverId + " " + senderId);
        var sendMessage = new SendMessage()
        {
            message = message,
            senderId = senderId,
            receiverId = receiverId,
            chatId = Utils.GetChatId(senderId, receiverId),
            time = DateTime.Now.ToString("HH:mm"),
            date = DateTime.Now.ToString("yyyy-MM-DD")
        };
        try
        {

            await DbHandler.StoreChat(System.Text.Json.JsonSerializer.Serialize(sendMessage));
            await Clients.Group(Utils.GetChatId(senderId, receiverId)).SendAsync("ReceiveMessage", sendMessage);
        }
        catch (Exception ex)
        {
            Console.WriteLine("Error While Sending Or Storing Chat" + ex.Message);
        }

    }

    public async Task AddToGroup(string userId, string receiverId)
    {

        try
        {

            await Groups.AddToGroupAsync(Connections[userId], Utils.GetChatId(userId, receiverId));
        }
        catch (Exception ex)
        {
            Console.WriteLine("errors" + ex.Message);
        }
    }

    public override async Task OnDisconnectedAsync(Exception exception)
    {
        var userId = Connections.FirstOrDefault(x => x.Value == Context.ConnectionId).Key;
        if (userId != null)
        {
            Connections.Remove(userId, out _);

            await base.OnDisconnectedAsync(exception);
        }
    }
}
