import AddIcon from "@mui/icons-material/Add";
import { Box, Button, Stack, TextField } from "@mui/material";
import type { FormEvent } from "react";
import { useMemo, useState } from "react";

import type * as api from "../../api";
import { getApiErrorMessage } from "../../api/errorMessages";
import { InlineAlert } from "../../components/InlineAlert";
import { LinkedBlockList, LinkedBlockVerb } from "../../components/LinkedBlockForm";
import { MoneyTable } from "../../components/MoneyTable";
import { PanelFrame } from "../../components/PanelFrame";
import { activeMembers, deriveDelta, formatCentsInput, parseCents, sumMoney } from "../../domain";
import { useAppSnackbar } from "../../hooks/useAppSnackbar";
import type { SplitMode } from "../../types";
import { customAmountInputs, expenseLiability } from "./expenseForm";
import { ExpenseSplitSection } from "./ExpenseSplitSection";
import { MemberAutocomplete } from "./MemberAutocomplete";
import type { RecordComposerProps } from "./types";

/**
 * Group credit form: `[receiver] received [amount] in group credit`, followed by the same
 * equal/ratio/custom split as an expense to decide who shares the credit.
 */
export function GroupCreditComposer({
  project,
  currentMember,
  initialDescription,
  title,
  backTo,
  submitLabel,
  submittingLabel,
  onSubmit,
  onBack,
  footer,
}: RecordComposerProps<"group_credit">) {
  const { showError } = useAppSnackbar();
  const members = useMemo(() => activeMembers(project.members), [project.members]);
  const [receiverMemberId, setReceiverMemberId] = useState(
    initialDescription?.receiverMemberId ?? currentMember.id,
  );
  const [amount, setAmount] = useState(
    initialDescription ? formatCentsInput(initialDescription.amount) : "",
  );
  const [splitMode, setSplitMode] = useState<SplitMode>(initialDescription ? "custom" : "equal");
  const [selectedIds, setSelectedIds] = useState(() =>
    initialDescription
      ? Object.keys(initialDescription.shares).map(Number)
      : members.map((member) => member.id),
  );
  const [ratios, setRatios] = useState<Record<number, string>>({});
  const [customAmounts, setCustomAmounts] = useState<Record<number, string>>(() =>
    initialDescription ? customAmountInputs(initialDescription.shares) : {},
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const cents = parseCents(amount);
  const shares = expenseLiability({
    total: cents ?? 0,
    splitMode,
    members,
    selectedIds,
    ratios,
    customAmounts,
  });
  const description: api.WritableRecordDescription = {
    type: "group_credit",
    receiverMemberId,
    amount: cents ?? 0,
    shares,
  };
  const delta = deriveDelta(description);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (cents === null || cents <= 0 || selectedIds.length === 0 || sumMoney(shares) !== cents) {
      setError("Check the amount and split.");
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({ description, delta });
    } catch (error) {
      showError(getApiErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PanelFrame title={title} backTo={backTo} onBack={onBack}>
      <Stack component="form" spacing={2} onSubmit={submit}>
        <LinkedBlockList>
          <Stack spacing={1.1}>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Box sx={{ flex: "1 1 auto", minWidth: 0 }}>
                <MemberAutocomplete
                  label="Receiver"
                  options={members}
                  value={members.find((member) => member.id === receiverMemberId) ?? null}
                  onChange={(member) => {
                    if (member) {
                      setReceiverMemberId(member.id);
                    }
                  }}
                />
              </Box>
              <LinkedBlockVerb>received</LinkedBlockVerb>
            </Stack>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Box sx={{ flex: "1 1 auto", minWidth: 0 }}>
                <TextField
                  fullWidth
                  label="Amount"
                  inputMode="decimal"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="12.34"
                  required
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Box>
              <LinkedBlockVerb>in group credit</LinkedBlockVerb>
            </Stack>
          </Stack>
        </LinkedBlockList>
        <ExpenseSplitSection
          heading="This credit should be shared by"
          credit
          members={members}
          splitMode={splitMode}
          selectedIds={selectedIds}
          ratios={ratios}
          customAmounts={customAmounts}
          liability={shares}
          onSplitMode={setSplitMode}
          onSelected={(memberId, selected) =>
            setSelectedIds((ids) =>
              selected
                ? [...ids, memberId].sort((left, right) => left - right)
                : ids.filter((id) => id !== memberId),
            )
          }
          onRatio={(memberId, value) => setRatios((next) => ({ ...next, [memberId]: value }))}
          onCustomAmount={(memberId, value) =>
            setCustomAmounts((next) => ({ ...next, [memberId]: value }))
          }
        />
        <MoneyTable title="Preview" project={project} map={delta} />
        {error ? <InlineAlert>{error}</InlineAlert> : null}
        <Button type="submit" variant="contained" startIcon={<AddIcon />} disabled={submitting}>
          {submitting ? submittingLabel : submitLabel}
        </Button>
      </Stack>
      {footer}
    </PanelFrame>
  );
}
