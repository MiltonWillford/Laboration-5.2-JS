// Denna fil ska innehålla din lösning till uppgiften (moment 5). 
//Av Milton Willford.
//OBS! Min dator är på finsk tid (en timme före Sverige), ifall det råkar lägga till en timme någonstans.//

"use strict";

/*  Delar till ej obligatorisk funktionalitet, som kan ge poäng för högre betyg
*   Radera rader för funktioner du vill visa på webbsidan. */
document.getElementById("player").style.display = "none";      // Radera denna rad för att visa musikspelare
document.getElementById("shownumrows").style.display = "none"; // Radera denna rad för att visa antal träffar


/* Här under börjar du skriva din JavaScript-kod */

document.addEventListener("DOMContentLoaded", () => {
    const list = document.getElementById("mainnavlist");            //kopplar till index dokumentet och de platser där informationen ska in//
    const info = document.getElementById("info");

    function convertDate(dateStr) {                                 //funktion som konverterar datumet från API:t//
        let day = new Date(parseInt(dateStr.substr(6)));            //raderar 6 tecken för att få med det som är relevant (ta bort "/Date("  //
        let hours = day.getHours();
        let minutes = day.getMinutes();
        if (hours < 10) hours = "0" + hours;                        //adderat "0" för att få ex. 09:52 istället för 9:52//
        if (minutes < 10) minutes = "0" + minutes;
        return hours + ":" + minutes;                               //ger den aktuella tiden för programmet i det format vi vill ha//
    }

    function getAllPages(scheduleURL) {                              //funktion för att hämta alla sidor av det aktuella API:t, page=1, page=2 osv.//
        let allBroadcasts = [];                                     //skapat variabel med tom array eftersom vi inte vet hur många sidor kanalerna har på förhand//

        function getPage(pageURL) {                                 //funktion som hämtar enskild sida//
            return fetch(pageURL)
                .then(response => response.json())                  //konverterar från json till js-objekt//
                .then(data => {
                    allBroadcasts = allBroadcasts.concat(data.schedule || []);  //mergar datan från "schedule" i api:t in i arrayen för allBroadcasts så att tablån kan visas olika beroende på vilken kanal det gäller//
                    if (data.pagination?.nextpage) {
                        return getPage(data.pagination.nextpage);   //om det finns en nästa sida så visas data från den//
                    } else {
                        return allBroadcasts;
                    }
                });
        }

        return getPage(scheduleURL);
    }

    function showTodaysSchedule(showSchedule) {                     //funktion som ska visa sändningsschemat för den aktuella dagen//
        info.innerHTML = "";                                        //raderar tidigare visat schema för andra kanaler så alla scheman inte läggs på varandra//
        const now = new Date();
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);                         //har satt detta eftersom vi bara vill visa sändningar som startar "idag"//

        const upcomingBroadcasts = showSchedule.filter(allPrograms => { //går igenom arrayen "schedule" i API:t och returnerar en ny array (upcomingBroadcasts) med de program som uppfyller våra krav//
            const start = new Date(parseInt(allPrograms.starttimeutc.substr(6)));
            return start >= now && start <= endOfDay;
        });

        if (upcomingBroadcasts.length === 0) {                       //om den skapade arrayen för kommande sändningar skulle råka vara tom ges meddelandet nedan//
            info.innerHTML = "<p>Det finns inga fler kommande sändningar idag.</p>";
            return;                                                  //ser till så meddelandet bara visas en gång//
        }

        upcomingBroadcasts.forEach(allPrograms => {
            const div = document.createElement("div");              //skapar de element som krävs för att kunna skriva ut programmets titel, tiden och vad programmet handlar om//
            const title = document.createElement("h4");
            const time = document.createElement("p");
            const description = document.createElement("p");

            title.textContent = allPrograms.title;                  //detta skrivs ut i <h4> som skapats för title//
            time.textContent = "Starttid: " + convertDate(allPrograms.starttimeutc) +  " - "  + "Sluttid: " + convertDate(allPrograms.endtimeutc);  //samma för tid i <p>//
            description.textContent = allPrograms.description;      // samma för beskrivning i <p>//

            div.appendChild(title);                                  //här sammanfogas de nya elementen med sitt föräldraelement div//
            div.appendChild(time);
            div.appendChild(description);
            info.appendChild(div);
        });
    } 

    [132, 163, 164, 212, 226].forEach(channelId => {               //array med kanaler där channelId loopas igenom på varje för att få fram kanalens namn//
        const scheduleURL = "https://api.sr.se/api/v2/scheduledepisodes?channelid=" + channelId + "&format=json";

        getAllPages(scheduleURL).then(fullSchedule => {
            if (fullSchedule.length === 0) return;                   // om fullSchedule är tom händer inget//

            const channelList = document.createElement("li");        //skapar list item där namnen ska hamna//

            if (fullSchedule[0].channel.name) {
                channelList.textContent = fullSchedule[0].channel.name; //om det finns kanalnamn läggs de till som <li>
            } else {
                channelList.textContent = channelId;
            }

            channelList.style.cursor = "pointer";

            
            channelList.addEventListener("mouseover", () => {     //kod för mouseover, som visar information om kanalen//
            const mouseOverUrl = "https://api.sr.se/api/v2/channels/" + channelId + "?format=json";
            
            fetch(mouseOverUrl)
                .then(response => response.json())
                .then(data => {
                
                if (data.channel.tagline) {
                    channelList.title = data.channel.tagline;       //kontrollerar om det finns en tagline i API-koden. Om det inte finns skrivs felmeddelande//
                
                } else {
                    channelList.title = "Kunde inte hämta kanalinformation";
}
        })
        .catch(error => {
            channelList.title = "Kunde inte hämta beskrivning";
            console.error("Kunde inte hämta information", channelId, error);
        });
});
        channelList.addEventListener("click", () => showTodaysSchedule(fullSchedule));      //eventlistener som visar schemat för dagens sändningar//

        document.getElementById("mainnavlist").appendChild(channelList);                    //fogar samman channelList med "mainnavlist" så att kanalnamnen hamnar på rätt plats//

        }).catch(error => console.error("Kunde inte hämta kanal(er)", channelId, error));
    });

});
