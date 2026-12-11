"use client";

import { loginAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ArrowRightIcon, EyeCloseIcon, EyeIcon, LockIcon, MailIcon } from "@/icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { signInSchema, type SignInFormData } from "./schema";

export default function SignInFormFields() {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setFocus,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
      keepLoggedIn: false,
    },
    mode: "onTouched",
  });

  // The API's message when the email/password is wrong or the server can't be reached
  const [formError, setFormError] = useState<string>();

  // On success the action redirects to the dashboard, so it only returns on failure.
  const handleFormSubmit = async (data: SignInFormData) => {
    setFormError(undefined);
    const result = await loginAction(data);
    if (result?.error) {
      setFormError(result.error);
      setFocus("password");
    }
  };

  // Stay in the "Signing in…" state while the browser moves to the dashboard
  const busy = isSubmitting || (isSubmitSuccessful && !formError);

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-5"
      noValidate
    >
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
        >
          {formError}
        </div>
      )}

      <Field data-invalid={Boolean(errors.email)}>
        <FieldLabel className="mb-1.5 block">Email</FieldLabel>
        <InputGroup className="h-12">
          <InputGroupAddon>
            <MailIcon className="size-5 text-gray-400" />
          </InputGroupAddon>
          <InputGroupInput
            {...register("email")}
            type="email"
            autoComplete="email"
            autoFocus
            placeholder="admin@alimonexpress.com"
            aria-invalid={errors.email ? "true" : undefined}
          />
        </InputGroup>
        <FieldError errors={[errors.email]} />
      </Field>

      <Field data-invalid={Boolean(errors.password)}>
        <FieldLabel className="mb-1.5 block">Password</FieldLabel>
        <InputGroup className="h-12">
          <InputGroupAddon>
            <LockIcon className="size-5 text-gray-400" />
          </InputGroupAddon>
          <InputGroupInput
            {...register("password")}
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={errors.password ? "true" : undefined}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-gray-500 dark:text-gray-400"
            >
              {showPassword ? (
                <EyeIcon className="text-current" />
              ) : (
                <EyeCloseIcon className="text-current" />
              )}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldError errors={[errors.password]} />
      </Field>

      <div className="flex items-center">
        <Field orientation="horizontal" className="w-auto items-center gap-3">
          <Controller
            control={control}
            name="keepLoggedIn"
            render={({ field }) => (
              <Checkbox
                id="keep-logged-in"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(Boolean(checked))}
              />
            )}
          />
          <FieldLabel
            htmlFor="keep-logged-in"
            className="text-theme-sm block cursor-pointer font-normal text-gray-700 dark:text-gray-400"
          >
            Keep me logged in
          </FieldLabel>
        </Field>
      </div>

      <div>
        <Button
          className="group h-12 w-full rounded-xl text-base shadow-lg shadow-brand-500/25"
          size="lg"
          type="submit"
          disabled={busy}
        >
          {busy ? "Signing in…" : "Sign in"}
          {!busy && <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />}
        </Button>
      </div>
    </form>
  );
}

