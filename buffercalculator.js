(function() {

        const calendarIcon =
            document.querySelector(
                '[data-testid="CalendarMonthIcon"]'
            );

        if (!calendarIcon) {

            alert(
                "Please go to WelPro Home Page and try again"
            );

            return;
        }

        calendarIcon.dispatchEvent(
            new MouseEvent(
                "click", {
                    bubbles: true,
                    cancelable: true,
                    view: window
                }
            )
        );

        const waitForCalendar = setInterval(() => {

                    const calendar =
                        document.querySelector(
                            ".react-calendar"
                        );

                    if (calendar) {

                        clearInterval(
                            waitForCalendar
                        );

                        // extract calendar data

			if (window.bufferCountdown) {
    				clearInterval(window.bufferCountdown);
			}

                        const monthLabel =
                            document
                            .querySelector(
                                ".react-calendar__navigation__label__labelText"
                            )
                            ?.textContent
                            ?.trim();
                        const existing =
                            document.getElementById(
                                "buffer-dashboard"
                            );

                        if (existing) {
                            existing.remove();
                        }

                        function timeToMinutes(time) {

                            if (!time) return null;

                            const [h, m] =
                            time.split(":");

                            return (
                                parseInt(h, 10) * 60 +
                                parseInt(m, 10)
                            );
                        }

                        function startCountdown(
						    earliestMinutes,
						    expectedMinutes,
							halfDayMinutes
						) {
						
						    const updateCountdown = () => {
						
						        const now = new Date();
						
						        const currentSeconds =
						            (now.getHours() * 3600) +
						            (now.getMinutes() * 60) +
						            now.getSeconds();
						
						        updateSingle(
						            "earliestCountdownTimer",
						            earliestMinutes * 60,
						            currentSeconds,
						            "#006400",
						            ""
						        );
						
						        updateSingle(
						            "expectedCountdownTimer",
						            expectedMinutes * 60,
						            currentSeconds,
						            "#006400",
						            ""
						        );

								updateSingle(
						            "halfDayCountdownTimer",
						            halfDayMinutes * 60,
						            currentSeconds,
						            "#006400",
						            ""
						        );
						    };
						
						    updateCountdown();
						
						    return setInterval(
						        updateCountdown,
						        1000
						    );
						}
						function updateSingle(
						    id,
						    targetSeconds,
						    currentSeconds,
						    overtimeColor,
						    label
						) {
						
						    const el =
						        document.getElementById(id);
						
						    if (!el) return;
						
						    const remaining =
						        targetSeconds -
						        currentSeconds;
						
						    if (remaining <= 0) {
						el.innerHTML =
    '<i class="fas fa-person-walking-dashed-line-arrow-right" style="color:#198754;font-size:16px;"></i>';
						
						    return;
						    }
						
						    const hrs =
						        Math.floor(
						            remaining / 3600
						        );
						
						    const mins =
						        Math.floor(
						            (remaining % 3600) / 60
						        );
						
						    const secs =
						        remaining % 60;
						
						    el.textContent =
						        `${label} ${hrs}:${mins
						            .toString()
						            .padStart(2, "0")}:${secs
						            .toString()
						            .padStart(2, "0")}`;
						}

                        function format12Hour(minutes) {

                            const h24 =
                                Math.floor(minutes / 60) % 24;

                            const mins =
                                minutes % 60;

                            const ampm =
                                h24 >= 12 ?
                                "PM" :
                                "AM";

                            let h12 =
                                h24 % 12;

                            if (h12 === 0) {
                                h12 = 12;
                            }

                            return (
                                h12 +
                                ":" +
                                String(mins)
                                .padStart(2, "0") +
                                " " +
                                ampm
                            );
                        }

                        const entries = [];

                        document
                            .querySelectorAll(
                                ".react-calendar__month-view__days .react-calendar__tile"
                            )
                            .forEach(tile => {

                                const date =
                                    parseInt(
                                        tile
                                        .querySelector("abbr")
                                        ?.textContent
                                        ?.trim(),
                                        10
                                    );

                                const clockIn =
                                    tile
                                    .querySelector(".checkInTime")
                                    ?.textContent
                                    ?.trim();

                                const clockOut =
                                    tile
                                    .querySelector(".checkOutTime")
                                    ?.textContent
                                    ?.trim();

                                const status =
                                    tile
                                    .querySelector(".status")
                                    ?.textContent
                                    ?.trim();

                                const hoursWorked =
                                    tile
                                    .querySelector(".dayHours")
                                    ?.textContent
                                    ?.trim();

                                entries.push({
                                    date,
                                    clockIn,
                                    clockOut,
                                    status,
                                    hoursWorked,
                                    tileClass: tile.className,
                                    isToday: tile.classList.contains(
                                        "react-calendar__tile--now"
                                    )
                                });
                            });

                        const attendanceEntries =
                            entries.filter(
                                e =>
                                e.clockIn &&
                                e.clockOut
                            );

						const attendanceExceptions =
						    entries.filter(
						        e =>
									(!e.isToday) &&
						            e.status === "A"
						    ).length;

                        let totalDeviation = 0;
                        let bufferCountUsed = 0;
                        let maxBufferTaken = 0;
                      	let pendingIntimation = 0;
						let totalOvertime = 0;

                        attendanceEntries.forEach(
                            day => {

                                const inMin =
                                    timeToMinutes(
                                        day.clockIn
                                    );

                                const outMin =
                                    timeToMinutes(
                                        day.clockOut
                                    );

                                if (
                                    inMin === null ||
                                    outMin === null
                                ) {
                                    return;
                                }

                                let adjustedOut =
                                    outMin;

                                if (
                                    adjustedOut <
                                    inMin
                                ) {
                                    adjustedOut +=
                                        1440;
                                }

                                const effectiveClockIn =
								    Math.max(
								        inMin,
								        8 * 60
								    );
								
								const duration =
								    (
								        adjustedOut -
								        effectiveClockIn
								    ) / 60;

								if (duration > 9) {
								    totalOvertime +=
								        (duration - 9) * 60;
								}
								
                                let deviation = 0;

                                if (
                                    duration < 9 &&
                                    duration >= 8.5
                                ) {
                                    deviation =
                                        (9 -
                                            duration) *
                                        60;

                                    totalDeviation +=
                                        deviation;

                                    bufferCountUsed++;
                                  
                                  	if(day.status === "P/2") {
                                      pendingIntimation++;
                                    }
                                    if (
                                        deviation >
                                        maxBufferTaken
                                    ) {
                                        maxBufferTaken =
                                            deviation;
                                    }
                                }
                            }
                        );

                        totalDeviation =
                            Math.round(
                                totalDeviation
                            );

						totalOvertime = 
							Math.round(
								totalOvertime
								);

                        maxBufferTaken =
                            Math.round(
                                maxBufferTaken
                            );

                        const remainingBuffer =
                            Math.max(
                                0,
                                90 -
                                totalDeviation
                            );

                        const bufferRemaining =
                            Math.max(
                                0,
                                10 -
                                bufferCountUsed
                            );

                        const currentMonthYear =
                            new Date()
                            .toLocaleDateString(
                                "en-US", {
                                    month: "long",
                                    year: "numeric"
                                }
                            );

                        const calendarMatchesCurrentMonth =
                            monthLabel &&
                            monthLabel === currentMonthYear;


            let todayEntry = null;

if (calendarMatchesCurrentMonth) {

    todayEntry =
        entries.find(
            e => e.isToday
        );
}


let todayClockIn =
    "--";

let expectedClockOut =
    "--";

let earliestClockOut =
    "--";

let expectedMinutes = null;
let earliestMinutes = null;
let halfDayMinutes = null;

let halfDayClockOut = "--";

let todayClockOut = "--";

const today =
    new Date();

const cutoffDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    24
);

const regularizationCutoffDays = Math.max(
    0,
    Math.ceil(
        (cutoffDate - today) /
        (1000 * 60 * 60 * 24)
    )
);

const cutoffColor =
    regularizationCutoffDays <= 3 ? "#dc3545" :
    regularizationCutoffDays <= 7 ? "#fd7e14" :
    "#198754";

var todayMessage = "";
                      
var pendingIntimationMessage = "";
var attendanceExceptionsMessage = "";
var regularizationCutoffMessage = "";
var pendingMessage = "";

if (todayEntry) {
    if (!todayEntry.clockIn) {

        todayClockIn =
            todayEntry.status ||
            "--";

    } else {

        const inMin =
            timeToMinutes(
                todayEntry.clockIn
            );
        const effectiveClockIn =
            Math.max(
                inMin,
                8 * 60
            );

       halfDayMinutes =
		    effectiveClockIn + 270;
		
		halfDayClockOut =
		    format12Hour(
		        halfDayMinutes
		    );

        todayClockIn =
            format12Hour(
                inMin
            );

        const actualClockOutMin =
            timeToMinutes(
                todayEntry.clockOut
            );

        if (
            actualClockOutMin !== null
        ) {

            let adjustedOut =
                actualClockOutMin;

            if (
                adjustedOut < inMin
            ) {
                adjustedOut += 1440;
            }

            const workedHours =
                (
                    adjustedOut -
                    inMin
                ) / 60;

            if (
                workedHours >= 8.5
            ) {

                todayClockOut =
                    format12Hour(
                        actualClockOutMin
                    );

                expectedClockOut = "--";
                earliestClockOut = "--";
                halfDayClockOut = "--";
                expectedMinutes = null;

            } else {

                // Still working
                todayClockOut = "--";
            }
        }

todayMessage =
                `<div style="
				        border-top:1px solid #ddd;
				        margin:12px 0;
				 "></div>

                            <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
                    <span>Today's Clock-In:</span>
                    <strong>${todayClockIn}</strong>
                </div>
`;

        if (todayClockOut === "--") {

            expectedMinutes =
                Math.max(
                    inMin + 540,
                    17 * 60
                );

            halfDayClockOut =
                format12Hour(
                    effectiveClockIn + 270
                );

            expectedClockOut =
                format12Hour(
                    expectedMinutes
                );

            const usableBuffer =
                Math.min(
                    remainingBuffer,
                    30
                );

			earliestMinutes =
				expectedMinutes -
				usableBuffer;
			 
			earliestClockOut =
				format12Hour(
				earliestMinutes
				);
			todayMessage +=
                `
                <div style="display:flex;align-items:center;margin-bottom:10px;">
				    <span style="width:160px;">Half-Day Clock-Out:</span>
				    <span id="halfDayCountdownTimer" style="flex:1;text-align:right;"></span>
				    <strong style="width:80px;text-align:right;">${halfDayClockOut}</strong>
				</div>
				
				<div style="display:flex;align-items:center;margin-bottom:10px;">
				    <span style="width:160px;">Earliest Clock-Out:</span>
				    <span id="earliestCountdownTimer" style="flex:1;text-align:right;"></span>
				    <strong style="width:80px;text-align:right;">${earliestClockOut}</strong>
				</div>
				
				<div style="display:flex;align-items:center;margin-bottom:10px;">
				    <span style="width:160px;">Expected Clock-Out:</span>
				    <span id="expectedCountdownTimer" style="flex:1;text-align:right;"></span>
				    <strong style="width:80px;text-align:right;">${expectedClockOut}</strong>
				</div>
`;
        }
else {
todayMessage += `
<div style="display:flex;justify-content:space-between;margin-bottom:10px;">
                    <span>Today's Clock-Out:</span>
                    <strong>${todayClockOut}</strong>
                </div>
`;
}

    }
}

const hasWarnings =
    pendingIntimation > 0 ||
    attendanceExceptions > 0;

if(hasWarnings){
	pendingMessage += `<div style="
				        border-top:1px solid #ddd;
				        margin:12px 0;
				 "></div>`;
	if(pendingIntimation > 0) {
        pendingMessage += `
        <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
        	<span>Pending Intimation:</span>
            <strong class="text-danger">${pendingIntimation} day${pendingIntimation !== 1 ? 's' : ''}
			</strong>
        </div>
                `;
      }

		if(attendanceExceptions>0){
		pendingMessage +=
		`
		<div style="display:flex;justify-content:space-between;margin-bottom:10px;">
		    <span>Pending Regularization:</span>
		    <strong class="text-danger">${attendanceExceptions} day${attendanceExceptions !== 1 ? 's' : ''}
		    </strong>
		</div>
		`;
		}
	pendingMessage += `
	<div style="display:flex;justify-content:space-between;margin-bottom:10px;">
    <span>Regularization Cutoff In:</span>
    <strong style="color:${cutoffColor}">
        ${regularizationCutoffDays} day${regularizationCutoffDays !== 1 ? "s" : ""}
    </strong>
</div>`;
}

const warningSymbol =
    regularizationCutoffDays > 3 ? '<i class="fa-solid fa-triangle-exclamation" style="color:#ffc107;font-size:18px;" title="Action Required"></i>' :
	'<i class="fa-solid fa-circle-exclamation" style="color:#ff5c5c;font-size:18px;animation:pulse 1.5s infinite" title="Urgent Action Required"></i>'

const statusIcon = hasWarnings
    ? warningSymbol
    : '<i class="fa-solid fa-circle-check" style="color:#28a745;font-size:18px;" title="All Clear"></i>';

const lastDayOfMonth =
    new Date(
        today.getFullYear(),
        today.getMonth() +
        1,
        0
    );

const bufferResetDays =
    Math.ceil(
        (
            lastDayOfMonth -
            today
        ) /
        (
            1000 *
            60 *
            60 *
            24
        )
    );


if (!document.getElementById("buffer-dashboard-styles")) {
    const style = document.createElement("style");
    style.id = "buffer-dashboard-styles";
    style.textContent = `
        @keyframes pulse {
            0%, 100% {
                opacity: 1;
            }
            50% {
                opacity: 0.2;
            }
        }
    `;
    document.head.appendChild(style);
}

const card =
    document.createElement(
        "div"
    );

card.id =
    "buffer-dashboard";

card.innerHTML = `
                <div id="dashboard-container" style="
            position:fixed;
            top:90px;
            right:24px;
            width:380px;
            background:white;
            border-radius:16px;
            box-shadow:0 12px 32px rgba(0,0,0,.18);
            z-index:999999;
            overflow:hidden;
			transition:
			    width .35s ease,
			    transform .2s ease,
			    box-shadow .2s ease;
            "
			onmouseover="
    			this.style.transform='translateY(-2px)';
    			this.style.boxShadow='0 16px 40px rgba(0,0,255,.40)';
			"
			onmouseout="
    			this.style.transform='translateY(0)';
    			this.style.boxShadow='0 12px 32px rgba(0,0,255,.18)';
				"
        >
            <div id="dashboard-header" style="
                background:linear-gradient(
                135deg,
                #160b8b,
                #2617c9);
                color:white;
                padding:10px 18px;
                font-size:large;
                font-weight: 600;
                display:flex;
                justify-content:space-between;
                align-items:center;
				cursor:pointer;
            ">
                <span>
                    Buffer Dashboard 
                </span>
		<!--<div style="
		display:flex;
		gap:6px;
		font-size:12px;
        background:rgba(255,255,255,.18);
        padding:4px 10px;
        border-radius:999px;
		">
		
		<span id="earliestCountdownTimer"></span>
		</div>
		<div style="
		display:flex;
		gap:6px;
		font-size:12px;
        background:rgba(255,255,255,.18);
        padding:4px 10px;
        border-radius:999px;
		">
		<span id="expectedCountdownTimer"></span>
		
		</div>-->
<!--                <div class="d-flex justify-content-end">
                <span id="downloadBufferDashboard" style="
                    cursor:pointer;
padding-right:5px;
                ">
                    <i class="fa-solid fa-download"></i>
                </span>
</div>-->
			<span>
			    ${statusIcon}
			</span>
            </div>

            <div id="dashboard-content" style="
			padding:18px 18px 0px 18px;
			overflow:hidden;
			transition:all .25s ease;">
                <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
                    <span>Total Deviation:</span>
                    <strong>${totalDeviation} min</strong>
                </div>

				<div style="display:flex;justify-content:space-between;margin-bottom:10px;">
				    <span>Total Overtime:</span>
				    <strong>${totalOvertime} min</strong>
				</div>

                <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
                    <span>Remaining Buffer:</span>
                    <strong>${remainingBuffer} min</strong>
                </div>

                <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
                    <span>Buffer Events Used:</span>
                    <strong>${bufferCountUsed} days</strong>
                </div>
				
                <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
                    <span>Buffer Events Remaining:</span>
                    <strong>${bufferRemaining} days</strong>
                </div>

                <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
                    <span>Buffer Resets In:</span>
                    <strong>${bufferResetDays} day${bufferResetDays !== 1 ? "s" : ""}</strong>
                </div>
				${pendingMessage}
				${pendingIntimationMessage}
				${attendanceExceptionsMessage}
				${regularizationCutoffMessage}
${todayMessage}
            </div>
			<div id="dashboard-body" style="
    background:rgba(255,255,255,.12);
    color:rgba(0,0,0,1);
    font-size:11px;
    padding:4px 4px;
	display:flex;
	justify-content:end;
	overflow:hidden;
    transition:all .25s ease;
">
    * Attendance regularization does not include previous month data
</div>

        </div>
    `;
document.body.appendChild(card);

setTimeout(() => {

 const header =
 document.getElementById(
 "dashboard-header"
 );

const content =
 document.getElementById(
 "dashboard-content"
 );

const container =
 document.getElementById(
 "dashboard-container"
 );

const dashboardBody =
 document.getElementById(
 "dashboard-body"
 );

// Always start expanded
content.style.display = "block";
dashboardBody.style.display = "flex";
container.style.width = "380px";

if (!header || !content) return;
 function collapseDashboard() {

    content.style.maxHeight = "0";
    content.style.opacity = "0";
    content.style.paddingTop = "0";
    content.style.paddingBottom = "0";

    dashboardBody.style.maxHeight = "0";
    dashboardBody.style.opacity = "0";
    dashboardBody.style.paddingTop = "0";
    dashboardBody.style.paddingBottom = "0";

    container.style.width = "200px";

    setTimeout(() => {
        content.style.display = "none";
        dashboardBody.style.display = "none";
    }, 250);
}
 function expandDashboard() {

    content.style.display = "block";
    dashboardBody.style.display = "flex";

    container.style.width = "380px";

    setTimeout(() => {

        content.style.maxHeight = "1000px";
        content.style.opacity = "1";
        content.style.paddingTop = "18px";
        content.style.paddingBottom = "0";

        dashboardBody.style.maxHeight = "50px";
        dashboardBody.style.opacity = "1";
        dashboardBody.style.paddingTop = "4px";
        dashboardBody.style.paddingBottom = "4px";

    }, 10);
}

 header.addEventListener(
	"click",
	(e) => {

		e.stopPropagation();

		const collapsed =
			content.style.display === "none";

		if (collapsed) {
			expandDashboard();
		} else {
			collapseDashboard();
		}
	}
);

 window.collapseDashboard =
     collapseDashboard;

}, 0);
//setTimeout(() => {
setTimeout(() => {

    function closeDashboard(e) {

        const dashboard =
            document.getElementById(
                "buffer-dashboard"
            );

        if (!dashboard) {
            document.removeEventListener(
                "click",
                closeDashboard
            );
            return;
        }

        if (
            !dashboard.contains(
                e.target
            )
        ) {

            window.collapseDashboard?.();
        }
    }

    document.addEventListener(
        "click",
        closeDashboard
    );

}, 0);
                      
const closeButton =
    document.querySelector(
        '[data-testid="CloseIcon"]'
    );

if (closeButton) {

    closeButton.dispatchEvent(
        new MouseEvent(	
            "click", {
                bubbles: true,
                cancelable: true,
                view: window
            }
        )
    );
}

//}, 100);

if (
    expectedMinutes !== null &&
    calendarMatchesCurrentMonth
) {
    window.bufferCountdown =
        startCountdown(
			earliestMinutes,
            expectedMinutes,
			halfDayMinutes
        );
}
// document
//     .getElementById("downloadBufferDashboard")
//     .addEventListener("click", () => {

//         const content = `
// BUFFER DASHBOARD
// ================

// Total Deviation       : ${totalDeviation} min
// Remaining Buffer      : ${remainingBuffer} min

// Buffer Events Used    : ${bufferCountUsed} days
// Buffer Events Remaining : ${bufferRemaining} days

// Buffer Resets In      : ${bufferResetDays} day${bufferResetDays !== 1 ? "s" : ""}

// Today's Clock-In      : ${todayClockIn}
// Expected Clock-Out    : ${expectedClockOut}
// Earliest Clock-Out    : ${earliestClockOut}
// Half-Day Clock-Out    : ${halfDayClockOut}
// `.trim();

//         const blob = new Blob(
//             [content], {
//                 type: "text/plain"
//             }
//         );

//         const url =
//             URL.createObjectURL(blob);

//         const a =
//             document.createElement("a");

//         const today =
//             new Date();

//         const dateString =
//             today.getFullYear() +
//             "-" +
//             String(today.getMonth() + 1).padStart(2, "0") +
//             "-" +
//             String(today.getDate()).padStart(2, "0");

//         a.href = url;

//         a.download =
//             `BufferDashboard-${dateString}.txt`;

//         document.body.appendChild(a);

//         a.click();

//         a.remove();

//         URL.revokeObjectURL(url);
//     });

}
}, 0);



})();
