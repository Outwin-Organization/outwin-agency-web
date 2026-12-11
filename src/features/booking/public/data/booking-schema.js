
export function getStepFields(stepId, form) {
  switch (stepId) {
    case 0:
      return ["customer_type"];
    case 101:
      return ["photographer_rental_type"];
    case 102:
      return [];
    case 1:
      return form.space === "outdoor"
        ? ["space", "location_address", "location_maps_url", "distance_category"]
        : ["space"];
    case 2:
      return ["service"];
    case 3:
      return form.space === "outdoor" ? [] : ["session"];
    case 301:
      return form.space === "outdoor" ? [] : ["setup"];
    case 4:
      // Custom setup details — all optional free-text, no required field
      return [];
    case 5:
      if (form.script_status === "has-script") return ["script_status", "script_file_name"];
      if (form.script_status === "need-help") return ["script_status", "script_idea"];
      return ["script_status"];
    case 6:
      return ["date", "timeStart", "timeEnd"];
    case 7:
      // Attendees has a default of 1, always valid
      return [];
    case 9:
      if (form.needs_editing === "yes") return ["needs_editing", "editing_type"];
      if (form.needs_editing === "no") return ["needs_editing", "raw_media_delivery"];
      return ["needs_editing"];
    case 10:
      return ["customer_name", "confirmation_method", "customer_phone"];
    default:
      return [];
  }
}
