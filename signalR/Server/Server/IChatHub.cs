namespace Server.Server;

public interface IChatHub
{
    public Task SendMessage(string message, string senderId, string receiverId);

    public Task AddToGroup(string senderId, string receiverId);
}
